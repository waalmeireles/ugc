-- =====================================================================
-- PORTFÓLIO ARTÍSTICO (aba "Artístico" do painel)
-- Onde colar: Supabase > seu projeto > SQL Editor > New query >
-- cole TUDO isto > Run. Pode rodar mais de uma vez sem medo.
-- =====================================================================

-- MÉTRICAS: números que você quer acompanhar (ex: seguidores, views de um vídeo).
create table if not exists public.artistico_metricas (
  id         uuid primary key default gen_random_uuid(),
  nome       text not null,          -- ex: Seguidores no Instagram
  valor      text,                   -- ex: 12,4 mil
  data       date,                   -- quando você anotou
  obs        text,
  criado_em  timestamptz not null default now()
);

-- EVENTOS: festivais, mostras, apresentações, oficinas.
create table if not exists public.artistico_eventos (
  id         uuid primary key default gen_random_uuid(),
  nome       text not null,          -- ex: Festival de Teatro de Brasília
  data       date,
  local      text,                   -- cidade ou espaço
  obs        text,                   -- o que você fez lá
  criado_em  timestamptz not null default now()
);

-- EMPRESAS TRABALHADAS: companhias, produtoras, marcas, grupos.
create table if not exists public.artistico_empresas (
  id         uuid primary key default gen_random_uuid(),
  nome       text not null,          -- ex: Cia. Circo Roda Viva
  trabalho   text,                   -- o que você fez (atriz, produção, cenografia...)
  periodo    text,                   -- ex: 2023 ou 2021 a 2024
  obs        text,
  criado_em  timestamptz not null default now()
);

-- TRANCAS (RLS): só você, logada, vê e mexe. Ninguém de fora lê nada.
alter table public.artistico_metricas enable row level security;
alter table public.artistico_eventos  enable row level security;
alter table public.artistico_empresas enable row level security;

drop policy if exists "dona faz tudo" on public.artistico_metricas;
drop policy if exists "dona faz tudo" on public.artistico_eventos;
drop policy if exists "dona faz tudo" on public.artistico_empresas;

create policy "dona faz tudo" on public.artistico_metricas
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));
create policy "dona faz tudo" on public.artistico_eventos
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));
create policy "dona faz tudo" on public.artistico_empresas
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));

grant select, insert, update, delete on public.artistico_metricas, public.artistico_eventos, public.artistico_empresas to authenticated;

-- As VISITAS do portfólio artístico vão para a mesma tabela "visitas" que já existe
-- (a página começa com /artistico), então não precisa de nada novo para elas.

notify pgrst, 'reload schema';
