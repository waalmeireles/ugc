-- =====================================================================
-- ABA TRANSCRIÇÕES DO PAINEL
-- Onde colar: Supabase > seu projeto > SQL Editor > New query >
-- cole TUDO isto > Run. Pode rodar mais de uma vez sem medo.
-- (Este mesmo trecho também está no banco.sql, parte 11.)
-- =====================================================================

-- Cada linha é um vídeo de referência que você quer guardar:
-- link: o endereço do vídeo (YouTube, Instagram ou TikTok).
-- plataforma: youtube, instagram, tiktok ou outra (o painel descobre sozinho pelo link).
-- titulo: um nome seu para achar depois.
-- roteiro: a transcrição do vídeo.
-- observacoes: o que você achou, o que quer aproveitar, ideias.
create table if not exists public.transcricoes (
  id             uuid primary key default gen_random_uuid(),
  link           text not null,
  plataforma     text not null default 'outra'
                 check (plataforma in ('youtube', 'instagram', 'tiktok', 'outra')),
  titulo         text,
  roteiro        text,
  observacoes    text,
  criado_em      timestamptz not null default now(),
  atualizado_em  timestamptz not null default now()
);

-- A tranca: só você, logada, lê e escreve. Ninguém de fora vê nada.
alter table public.transcricoes enable row level security;
drop policy if exists "dona faz tudo" on public.transcricoes;
create policy "dona faz tudo" on public.transcricoes
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));
grant select, insert, update, delete on public.transcricoes to authenticated;

notify pgrst, 'reload schema';
