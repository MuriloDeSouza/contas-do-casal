-- Contas do Casal: banco no Supabase
-- Rode este arquivo inteiro uma vez em: Supabase > SQL Editor > New query > Run.
-- Pode rodar de novo sem problema (ele não apaga dados).

-- Uma "casa" junta as pessoas que dividem as contas.
create table if not exists public.casas (
  id uuid primary key default gen_random_uuid(),
  nome text not null default 'Nossa casa',
  codigo text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  criado_em timestamptz not null default now()
);

-- Quem faz parte de cada casa, e se é a Pessoa 1 (p1) ou a Pessoa 2 (p2) do app.
create table if not exists public.membros (
  casa_id uuid not null references public.casas(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  pessoa text not null check (pessoa in ('p1','p2')),
  criado_em timestamptz not null default now(),
  primary key (casa_id, user_id),
  unique (casa_id, pessoa)
);

-- Todos os dados do app. Cada item (um gasto, uma fixa, um objetivo...) é uma linha.
create table if not exists public.docs (
  casa_id uuid not null references public.casas(id) on delete cascade,
  col text not null check (col in ('casa','pessoas','fixas','objetivos','gastos','ciclos')),
  id text not null,
  data jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now(),
  atualizado_por uuid default auth.uid(),
  primary key (casa_id, col, id)
);

create or replace function public.tocar_doc() returns trigger language plpgsql set search_path = public as $$
begin new.atualizado_em := now(); new.atualizado_por := auth.uid(); return new; end $$;
drop trigger if exists docs_tocar on public.docs;
create trigger docs_tocar before insert or update on public.docs for each row execute function public.tocar_doc();

-- Diz se quem está logado é membro da casa (usado pelas regras de acesso).
create or replace function public.sou_membro(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.membros where casa_id = c and user_id = auth.uid())
$$;

-- Regras de acesso (RLS): cada um só enxerga e altera os dados da própria casa.
alter table public.casas enable row level security;
alter table public.membros enable row level security;
alter table public.docs enable row level security;

drop policy if exists casas_ler on public.casas;
create policy casas_ler on public.casas for select to authenticated using (public.sou_membro(id));

drop policy if exists membros_ler on public.membros;
create policy membros_ler on public.membros for select to authenticated using (public.sou_membro(casa_id));

drop policy if exists docs_ler on public.docs;
create policy docs_ler on public.docs for select to authenticated using (public.sou_membro(casa_id));
drop policy if exists docs_criar on public.docs;
create policy docs_criar on public.docs for insert to authenticated with check (public.sou_membro(casa_id));
drop policy if exists docs_alterar on public.docs;
create policy docs_alterar on public.docs for update to authenticated using (public.sou_membro(casa_id)) with check (public.sou_membro(casa_id));
drop policy if exists docs_apagar on public.docs;
create policy docs_apagar on public.docs for delete to authenticated using (public.sou_membro(casa_id));

-- Criar uma casa nova (quem cria escolhe se é p1 ou p2).
create or replace function public.criar_casa(p_nome text, p_pessoa text)
returns public.casas language plpgsql security definer set search_path = public as $$
declare c public.casas;
begin
  if auth.uid() is null then raise exception 'Faça login primeiro'; end if;
  if p_pessoa not in ('p1','p2') then raise exception 'Pessoa inválida'; end if;
  insert into public.casas (nome) values (coalesce(nullif(trim(p_nome), ''), 'Nossa casa')) returning * into c;
  insert into public.membros (casa_id, user_id, pessoa) values (c.id, auth.uid(), p_pessoa);
  return c;
end $$;

-- Entrar numa casa com o código de convite (fica com a pessoa que ainda está livre).
create or replace function public.entrar_na_casa(p_codigo text)
returns public.casas language plpgsql security definer set search_path = public as $$
declare c public.casas; livre text;
begin
  if auth.uid() is null then raise exception 'Faça login primeiro'; end if;
  select * into c from public.casas where codigo = upper(trim(p_codigo));
  if c.id is null then raise exception 'Código não encontrado'; end if;
  if exists (select 1 from public.membros where casa_id = c.id and user_id = auth.uid()) then return c; end if;
  select x into livre from unnest(array['p1','p2']) x
   where not exists (select 1 from public.membros m where m.casa_id = c.id and m.pessoa = x) limit 1;
  if livre is null then raise exception 'Essa casa já tem duas pessoas'; end if;
  insert into public.membros (casa_id, user_id, pessoa) values (c.id, auth.uid(), livre);
  return c;
end $$;

-- Atualizar só alguns campos de um item, sem apagar os outros.
create or replace function public.salvar_parcial(p_casa uuid, p_col text, p_id text, p_patch jsonb)
returns void language sql security invoker set search_path = public as $$
  insert into public.docs (casa_id, col, id, data) values (p_casa, p_col, p_id, p_patch)
  on conflict (casa_id, col, id) do update set data = public.docs.data || excluded.data
$$;

revoke all on function public.criar_casa(text, text) from public, anon;
revoke all on function public.entrar_na_casa(text) from public, anon;
revoke all on function public.salvar_parcial(uuid, text, text, jsonb) from public, anon;
grant execute on function public.criar_casa(text, text) to authenticated;
grant execute on function public.entrar_na_casa(text) to authenticated;
grant execute on function public.salvar_parcial(uuid, text, text, jsonb) to authenticated;
revoke all on function public.sou_membro(uuid) from public, anon;
grant execute on function public.sou_membro(uuid) to authenticated;

-- Permissões das tabelas para quem está logado (as regras RLS acima ainda filtram por casa).
grant usage on schema public to authenticated;
grant select on public.casas, public.membros to authenticated;
grant select, insert, update, delete on public.docs to authenticated;

-- Tempo real: quando um lança um gasto, aparece na hora no celular do outro.
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;
