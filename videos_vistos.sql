-- =====================================================================
-- VÍDEOS MAIS VISTOS DO PORTFÓLIO UGC (aba "Portfólio" do painel)
-- Onde colar: Supabase > seu projeto > SQL Editor > New query >
-- cole TUDO isto > Run. Pode rodar mais de uma vez sem medo.
-- =====================================================================

-- Uma linha cada vez que alguém dá play num vídeo do portfólio.
-- Não guarda nada de quem assistiu: nem nome, nem IP, nem aparelho.
-- video: o código do vídeo.  nome: o nome que aparece no site.
-- secao: de onde ele foi tocado (Nichos, UGC Canvas ou Pastas).
create table if not exists public.videos_vistos (
  id     uuid primary key default gen_random_uuid(),
  data   timestamptz not null default now(),
  video  text not null,
  nome   text,
  secao  text
);
create index if not exists videos_vistos_data_idx on public.videos_vistos (data);

alter table public.videos_vistos enable row level security;
drop policy if exists "dona faz tudo" on public.videos_vistos;
drop policy if exists "site registra video visto" on public.videos_vistos;

-- Você, logada, lê e apaga.
create policy "dona faz tudo" on public.videos_vistos
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));

-- O site (quem não está logado) só pode ANOTAR um play, com textos curtos. Não lê nada.
create policy "site registra video visto" on public.videos_vistos
  for insert to anon
  with check (
    char_length(video) between 1 and 200
    and coalesce(char_length(nome), 0) <= 200
    and coalesce(char_length(secao), 0) <= 40
  );

grant select, insert, update, delete on public.videos_vistos to authenticated;
grant insert on public.videos_vistos to anon;

notify pgrst, 'reload schema';
