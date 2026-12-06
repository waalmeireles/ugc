-- =====================================================================
-- CUPONS DO LINK DA BIO
-- Onde colar: Supabase > seu projeto > SQL Editor > New query >
-- cole TUDO isto > Run. Pode rodar mais de uma vez sem medo.
-- (Este mesmo trecho também está no banco.sql, parte 12.)
-- =====================================================================

-- Cada linha é um cupom ou link de desconto das suas afiliações:
-- marca: o nome da loja.  desconto: o que aparece em destaque (ex: 10% OFF).
-- descricao: uma frase curtinha (opcional).  codigo: o cupom (opcional).
-- link: o seu link de afiliada.  validade: até quando vale (opcional).
-- ativo: falso esconde do link da bio sem apagar.  ordem: posição na lista.
create table if not exists public.cupons (
  id         uuid primary key default gen_random_uuid(),
  marca      text not null,
  desconto   text,
  descricao  text,
  codigo     text,
  link       text,
  validade   date,
  ativo      boolean not null default true,
  ordem      integer not null default 0,
  criado_em  timestamptz not null default now()
);

alter table public.cupons enable row level security;
drop policy if exists "dona faz tudo" on public.cupons;
drop policy if exists "bio le cupons ativos" on public.cupons;

-- Você, logada, faz tudo.
create policy "dona faz tudo" on public.cupons
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));

-- O link da bio (quem não está logado) só LÊ os cupons ativos e dentro da validade.
create policy "bio le cupons ativos" on public.cupons
  for select to anon
  using (ativo = true and (validade is null or validade >= current_date));

grant select, insert, update, delete on public.cupons to authenticated;
grant select on public.cupons to anon;

notify pgrst, 'reload schema';
