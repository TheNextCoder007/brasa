-- ============================================================
--  BRASA — tabela de saves na nuvem (Supabase, plano grátis)
--  Cole tudo isto em: Supabase → SQL Editor → New query → RUN
-- ============================================================

create table if not exists public.saves (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- Cada jogador só enxerga e altera o PRÓPRIO save.
alter table public.saves enable row level security;

drop policy if exists "ler o proprio save"      on public.saves;
drop policy if exists "criar o proprio save"    on public.saves;
drop policy if exists "atualizar o proprio save" on public.saves;

create policy "ler o proprio save"
  on public.saves for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "criar o proprio save"
  on public.saves for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "atualizar o proprio save"
  on public.saves for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Projetos novos do Supabase não liberam tabelas novas para a API automaticamente.
-- Só usuários logados podem ler/gravar (e as regras acima limitam ao próprio save).
grant select, insert, update on public.saves to authenticated;
revoke all on public.saves from anon;
