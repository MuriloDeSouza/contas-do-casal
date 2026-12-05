# Contas do Casal: colocar no ar (GitHub Pages + Supabase)

O app vira um site com login. Você e a Raíssa abrem o mesmo link, cada um entra com o próprio e-mail, e os dois veem e lançam na mesma casa, em tempo real. No celular, dá para "instalar" o site na tela inicial e ele abre como um aplicativo, sem loja.

Tempo total: uns 20 minutos.

## O que tem nesta pasta

| Arquivo | Para que serve |
|---|---|
| `index.html` | O app inteiro |
| `supabase-db.js` | Login, casa compartilhada e sincronização com o Supabase |
| `config.js` | **Você edita:** URL e chave do seu Supabase |
| `supabase.sql` | Cria as tabelas e as regras de acesso no banco |
| `manifest.webmanifest`, `sw.js`, `icons/` | Deixam o app instalável no celular |
| `.nojekyll` | Avisa o GitHub Pages para servir os arquivos como estão |

## 1. Criar o banco no Supabase

1. Entre em [supabase.com](https://supabase.com) e clique em **New project**. Escolha um nome (ex.: `contas-do-casal`), crie uma senha do banco e a região **South America (São Paulo)**.
2. Quando o projeto terminar de criar, vá em **SQL Editor > New query**, cole todo o conteúdo de `supabase.sql` e clique em **Run**. Deve aparecer "Success. No rows returned".
3. Vá em **Project Settings > API** (ou **Data API**) e copie dois valores:
   - **Project URL** (algo como `https://abcdxyz.supabase.co`)
   - **anon public** key (um texto longo que começa com `eyJ...`)

   Use só a chave **anon**. Nunca coloque a `service_role` no site.

## 2. Colocar a URL e a chave no app

Abra `config.js` e preencha:

```js
window.CASA_CONFIG = {
  supabaseUrl: "https://abcdxyz.supabase.co",
  supabaseAnonKey: "eyJhbGciOi..."
};
```

A chave anon pode ficar pública no GitHub: ela sozinha não abre nada. Quem protege os dados são as regras do `supabase.sql`, que deixam cada pessoa ver só a casa da qual faz parte.

## 3. Publicar no GitHub Pages

1. No GitHub, crie um repositório novo (ex.: `contas-do-casal`). Pode ser público. Repositório privado com Pages só funciona em plano pago.
2. Envie **todos os arquivos desta pasta** para a raiz do repositório (pelo botão **Add file > Upload files**, arrastando tudo, ou por `git push`). O `index.html` precisa ficar na raiz.
3. Vá em **Settings > Pages**. Em **Source**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)**, e salve.
4. Em um ou dois minutos o link aparece no topo da página, no formato `https://SEU-USUARIO.github.io/contas-do-casal/`.

## 4. Avisar o Supabase sobre o link

Em **Authentication > URL Configuration**:

- **Site URL**: cole o link do GitHub Pages.
- **Redirect URLs**: adicione o mesmo link.

Assim o e-mail de confirmação de conta volta para o app.

Opcional, para facilitar: em **Authentication > Sign In / Providers > Email**, desligue **Confirm email**. Aí a conta já entra direto ao ser criada, sem precisar abrir o e-mail. Como só vocês dois vão usar, é seguro.

## 5. Primeiro acesso

**Você (Murilo):**

1. Abra o link, digite e-mail e uma senha e toque em **Criar conta com este e-mail e senha**.
2. Em **Sua casa**, deixe **Pessoa 1** marcado e toque em **Criar casa**.
3. Toque em **Conta** (no topo) para ver o **código de convite**. Mande esse código para a Raíssa.

**Raíssa:**

1. Abre o mesmo link e cria a conta dela.
2. Toca em **Já tenho um código**, digita o código e entra. Ela fica como Pessoa 2 automaticamente.

Daí em diante, o que um lança aparece na hora para o outro. No formulário de gasto, "Quem pagou" já vem marcado com quem está logado.

## 6. Trazer os dados que vocês já têm

Os dados que estão no app atual (o link do Claude) não passam sozinhos para o Supabase. Para levar:

1. No app atual, vá em **Rendas e ajustes > Backup dos dados > Gerar backup** e copie o texto.
2. No app novo (já logado na casa), vá no mesmo lugar, cole o texto na caixa e toque em **Importar backup colado** (duas vezes, para confirmar).

## 7. Instalar no celular

- **iPhone (Safari):** abra o link, toque em **Compartilhar** e depois em **Adicionar à Tela de Início**.
- **Android (Chrome):** abra o link, toque no menu **⋮** e depois em **Instalar app** (ou **Adicionar à tela inicial**).

O ícone aparece junto com os outros apps e abre em tela cheia. Quando o app for atualizado no GitHub, a próxima abertura já pega a versão nova.

## Se algo der errado

- **"Falta configurar o Supabase (config.js)"**: a URL ou a chave em `config.js` ficaram vazias, ou o arquivo não subiu.
- **"Confirme seu e-mail"**: abra o link do e-mail de confirmação, ou desligue a confirmação (passo 4).
- **"Código não encontrado"**: confira o código em **Conta** no celular de quem criou a casa. Letras maiúsculas ou minúsculas tanto faz.
- **O outro não vê o que eu lancei na hora**: puxe a página para recarregar. Se continuar, confira se a última linha do `supabase.sql` rodou (ela liga o tempo real na tabela `docs`).

## Como os dados ficam guardados

- `casas`: cada casa e o código de convite.
- `membros`: quem é de qual casa, e se é a Pessoa 1 ou 2.
- `docs`: tudo do app (gastos, fixas, objetivos, ajustes). Cada item é uma linha, com o conteúdo em JSON.

Isso já deixa pronto para, no futuro, outras casas usarem o mesmo app, cada uma vendo só os próprios dados.
