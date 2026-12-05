/* Contas do Casal: ponte entre o app e o Supabase.
   Cuida do login, da casa compartilhada e da sincronização em tempo real.
   O app só enxerga uma API simples: collection(col).doc(id).set/update/delete e onSnapshot. */
(function () {
  "use strict";
  const CFG = window.CASA_CONFIG || {};
  const LS_APP = "contas-casal-v2";
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- tela de login e de casa ---------- */
  const css = document.createElement("style");
  css.textContent =
    ".auth{position:fixed;inset:0;z-index:40;background:var(--bg);overflow:auto;display:flex;align-items:flex-start;justify-content:center;" +
    "padding:max(32px,env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) 32px max(16px,env(safe-area-inset-left,0px))}" +
    ".auth .card{width:100%;max-width:380px;margin-top:6vh}.auth form{display:flex;flex-direction:column;gap:12px}" +
    ".auth label{display:flex;flex-direction:column;gap:4px}.auth .err{color:var(--bad);font-size:.88rem;min-height:1.2em}" +
    ".auth .or{display:flex;gap:8px;flex-wrap:wrap}.auth h1{margin-bottom:4px}.auth .code{font-family:ui-monospace,monospace;font-size:1.3rem;letter-spacing:.12em}";
  document.head.appendChild(css);
  let box = null;
  function tela(html) {
    if (!box) { box = document.createElement("div"); box.className = "auth"; box.setAttribute("role", "dialog"); document.body.appendChild(box); }
    box.innerHTML = "<div class='card'>" + html + "</div>"; box.hidden = false;
    const f = box.querySelector("input"); if (f) setTimeout(() => f.focus(), 30);
    return box;
  }
  function fechaTela() { if (box) box.hidden = true; }
  const msgErro = e => {
    const m = (e && (e.message || e.error_description)) || String(e || "");
    if (/Invalid login/i.test(m)) return "E-mail ou senha incorretos.";
    if (/Email not confirmed/i.test(m)) return "Confirme seu e-mail pelo link que chegou na caixa de entrada.";
    if (/already registered/i.test(m)) return "Esse e-mail já tem conta. Use Entrar.";
    if (/at least 6|Password should/i.test(m)) return "A senha precisa ter pelo menos 6 caracteres.";
    if (/Failed to fetch|NetworkError/i.test(m)) return "Sem conexão. Confira a internet.";
    return m || "Algo deu errado. Tente de novo.";
  };

  function pedeLogin(sb) {
    return new Promise(resolve => {
      const b = tela(
        "<h1>Contas do Casal</h1><p class='sub' style='margin-top:0'>Entre com seu e-mail. Cada um de vocês tem o próprio login e os dois veem a mesma casa.</p>" +
        "<form novalidate><label>E-mail<input type='email' id='auEmail' autocomplete='email' required></label>" +
        "<label>Senha<input type='password' id='auSenha' autocomplete='current-password' minlength='6' required></label>" +
        "<div class='err' id='auErr' role='alert'></div>" +
        "<button class='btn' type='submit'>Entrar</button>" +
        "<button class='x' type='button' id='auNova'>Criar conta com este e-mail e senha</button></form>");
      const val = () => [b.querySelector("#auEmail").value.trim(), b.querySelector("#auSenha").value];
      const err = t => (b.querySelector("#auErr").textContent = t);
      b.querySelector("form").addEventListener("submit", async e => {
        e.preventDefault(); const [email, password] = val(); if (!email || !password) return err("Preencha e-mail e senha.");
        err(""); const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) return err(msgErro(error)); resolve(data.session);
      });
      b.querySelector("#auNova").addEventListener("click", async () => {
        const [email, password] = val(); if (!email || password.length < 6) return err("Digite o e-mail e uma senha com 6 caracteres ou mais.");
        err(""); const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
        if (error) return err(msgErro(error));
        if (data.session) return resolve(data.session);
        err(""); b.querySelector("#auErr").style.color = "var(--good)";
        b.querySelector("#auErr").textContent = "Conta criada. Abra o e-mail de confirmação, clique no link e depois entre aqui.";
      });
    });
  }

  function pedeCasa(sb) {
    return new Promise(resolve => {
      let pessoa = "p1";
      const b = tela(
        "<h1>Sua casa</h1><p class='sub' style='margin-top:0'>Quem chega primeiro cria a casa e passa o código para o outro.</p>" +
        "<form id='auCriar' novalidate><h2 style='margin:0'>Criar a casa</h2>" +
        "<label>Nome da casa<input id='auNome' value='Nossa casa' maxlength='40'></label>" +
        "<div><h3 style='margin-bottom:6px'>No app, eu sou</h3><div class='seg' id='auPessoa'>" +
        "<button type='button' data-aup='p1' aria-pressed='true'>Pessoa 1</button><button type='button' data-aup='p2' aria-pressed='false'>Pessoa 2</button></div>" +
        "<div class='sub' style='font-size:.82rem;margin-top:4px'>Se vocês já usavam o app, Pessoa 1 é quem aparece primeiro em Rendas e ajustes.</div></div>" +
        "<button class='btn' type='submit'>Criar casa</button></form>" +
        "<hr style='border:0;border-top:1px solid var(--line);margin:18px 0'>" +
        "<form id='auEntrar' novalidate><h2 style='margin:0'>Já tenho um código</h2>" +
        "<label>Código da casa<input id='auCodigo' autocapitalize='characters' autocomplete='off' maxlength='12' placeholder='Ex.: 3F9A1C2B'></label>" +
        "<button class='btn' type='submit'>Entrar na casa</button></form>" +
        "<div class='err' id='auErr' role='alert' style='margin-top:10px'></div>" +
        "<button class='x' type='button' id='auSair' style='margin-top:6px'>Sair desta conta</button>");
      const err = t => (b.querySelector("#auErr").textContent = t);
      b.querySelector("#auPessoa").addEventListener("click", e => {
        const t = e.target.closest("[data-aup]"); if (!t) return; pessoa = t.dataset.aup;
        b.querySelectorAll("[data-aup]").forEach(x => x.setAttribute("aria-pressed", String(x === t)));
      });
      b.querySelector("#auCriar").addEventListener("submit", async e => {
        e.preventDefault(); err("");
        const { data, error } = await sb.rpc("criar_casa", { p_nome: b.querySelector("#auNome").value, p_pessoa: pessoa });
        if (error) return err(msgErro(error)); resolve(data);
      });
      b.querySelector("#auEntrar").addEventListener("submit", async e => {
        e.preventDefault(); err(""); const c = b.querySelector("#auCodigo").value.trim(); if (!c) return err("Digite o código.");
        const { data, error } = await sb.rpc("entrar_na_casa", { p_codigo: c });
        if (error) return err(msgErro(error)); resolve(data);
      });
      b.querySelector("#auSair").addEventListener("click", () => sair(sb));
    });
  }

  async function sair(sb) {
    try { await sb.auth.signOut(); } catch (e) { }
    try { localStorage.removeItem(LS_APP); } catch (e) { }
    location.reload();
  }

  function botaoConta(sb, user, casa, me) {
    const host = document.querySelector(".topbtns"); if (!host) return;
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "x"; bt.textContent = "Conta";
    host.appendChild(bt);
    bt.addEventListener("click", () => {
      const b = tela(
        "<h2 style='margin-top:0'>" + esc(casa.nome) + "</h2>" +
        "<p class='sub'>Logado como <b>" + esc(user.email) + "</b> (" + (me === "p2" ? "Pessoa 2" : "Pessoa 1") + ").</p>" +
        "<h3 style='margin-bottom:4px'>Código para convidar</h3><div class='code'>" + esc(casa.codigo) + "</div>" +
        "<p class='sub' style='font-size:.85rem'>A outra pessoa cria a conta dela no app, toca em “Já tenho um código” e digita este código.</p>" +
        "<div class='or'><button class='btn' type='button' id='auFechar'>Voltar ao app</button><button class='x' type='button' id='auSair'>Sair</button></div>");
      b.querySelector("#auFechar").addEventListener("click", fechaTela);
      b.querySelector("#auSair").addEventListener("click", () => sair(sb));
    });
  }

  /* ---------- dados ---------- */
  function criaDB(sb, casaId, me, setSync) {
    const cache = {};           // col -> Map(id -> data)
    const ouvintes = [];        // {col, id|null, cb}
    const mapa = col => (cache[col] = cache[col] || new Map());
    let carregado = false;

    function emite(col) {
      if (!carregado) return;
      for (const o of ouvintes) {
        if (o.col !== col) continue;
        const m = mapa(col);
        if (o.id) { const d = m.get(o.id); o.cb({ exists: d !== undefined, data: () => d, metadata: { fromCache: false } }); }
        else o.cb({ docs: [...m.entries()].map(([id, d]) => ({ id, data: () => d })), metadata: { fromCache: false } });
      }
    }
    const emiteTudo = () => ["casa", "pessoas", "fixas", "objetivos", "gastos", "ciclos"].forEach(emite);

    async function recarrega() {
      const linhas = []; let de = 0; const PAG = 1000;
      for (;;) {
        const { data, error } = await sb.from("docs").select("col,id,data").eq("casa_id", casaId).range(de, de + PAG - 1);
        if (error) throw error; linhas.push(...data); if (data.length < PAG) break; de += PAG;
      }
      Object.keys(cache).forEach(k => cache[k].clear());
      for (const r of linhas) mapa(r.col).set(r.id, r.data);
      carregado = true; emiteTudo();
    }

    const aplica = (col, id, d) => { if (d === null) mapa(col).delete(id); else mapa(col).set(id, d); emite(col); };
    sb.channel("casa-" + casaId)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "docs", filter: "casa_id=eq." + casaId }, p => aplica(p.new.col, p.new.id, p.new.data))
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "docs", filter: "casa_id=eq." + casaId }, p => aplica(p.new.col, p.new.id, p.new.data))
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "docs" }, p => { const o = p.old || {}; if (o.casa_id === casaId && o.col) aplica(o.col, o.id, null); })
      .subscribe(st => {
        if (st === "SUBSCRIBED") { recarrega().then(() => setSync("ok", "Sincronizado entre vocês")).catch(() => setSync("warn", "Erro ao ler os dados. Recarregue a página.")); }
        else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT") setSync("warn", "Sem tempo real agora. Os dados salvam, mas recarregue para ver os do outro.");
      });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && carregado) recarrega().catch(() => { }); });

    const falhou = async error => { try { await recarrega(); } catch (e) { } throw error; };
    function doc(col, id) {
      return {
        async set(data) {
          aplica(col, id, JSON.parse(JSON.stringify(data)));
          const { error } = await sb.from("docs").upsert({ casa_id: casaId, col, id, data });
          if (error) return falhou(error);
        },
        async update(patch) {
          aplica(col, id, Object.assign({}, mapa(col).get(id) || {}, patch));
          const { error } = await sb.rpc("salvar_parcial", { p_casa: casaId, p_col: col, p_id: id, p_patch: patch });
          if (error) return falhou(error);
        },
        async delete() {
          aplica(col, id, null);
          const { error } = await sb.from("docs").delete().match({ casa_id: casaId, col, id });
          if (error) return falhou(error);
        },
        onSnapshot(cb) { ouvintes.push({ col, id, cb }); emite(col); }
      };
    }
    return {
      me,
      collection: col => ({ doc: id => doc(col, id), onSnapshot(cb) { ouvintes.push({ col, id: null, cb }); emite(col); } }),
      doc: path => { const [c, i] = path.split("/"); return doc(c, i); }
    };
  }

  /* ---------- entrada ---------- */
  window.casaDB = async function ({ setSync }) {
    if (!CFG.supabaseUrl || !CFG.supabaseAnonKey || !window.supabase) {
      setSync("warn", "Falta configurar o Supabase (config.js)"); return null;
    }
    const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    let { data: { session } } = await sb.auth.getSession();
    if (!session) { setSync("warn", "Entre para ver os dados"); session = await pedeLogin(sb); }
    const user = session.user;
    let { data: mem, error } = await sb.from("membros").select("casa_id,pessoa,casas(id,nome,codigo)").eq("user_id", user.id).order("criado_em").limit(1);
    if (error) { setSync("warn", "Erro ao ler a casa. Recarregue a página."); return null; }
    let casa, me;
    if (mem && mem.length) { casa = mem[0].casas; me = mem[0].pessoa; }
    else {
      casa = await pedeCasa(sb);
      const r = await sb.from("membros").select("pessoa").eq("user_id", user.id).eq("casa_id", casa.id).single();
      me = r.data && r.data.pessoa;
    }
    fechaTela();
    sb.auth.onAuthStateChange(ev => { if (ev === "SIGNED_OUT") location.reload(); });
    botaoConta(sb, user, casa, me);
    return criaDB(sb, casa.id, me, setSync);
  };
})();
