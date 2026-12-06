-- =====================================================================
-- SITES DE CAMPANHAS (aba "Sites" do painel)
-- Onde colar: Supabase > seu projeto > SQL Editor > New query >
-- cole TUDO isto > Run. Pode rodar mais de uma vez sem medo.
-- =====================================================================

-- Cada linha é um site onde você costuma ter campanhas.
-- nome: como você chama o site.  link: o endereço.  obs: anotação (opcional).
create table if not exists public.sites (
  id         uuid primary key default gen_random_uuid(),
  nome       text not null,
  link       text,
  obs        text,
  criado_em  timestamptz not null default now()
);

-- TRANCA (RLS): só você, logada, vê e mexe. Ninguém de fora lê nada.
alter table public.sites enable row level security;
drop policy if exists "dona faz tudo" on public.sites;
create policy "dona faz tudo" on public.sites
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));

grant select, insert, update, delete on public.sites to authenticated;

notify pgrst, 'reload schema';
