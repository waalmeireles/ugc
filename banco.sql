-- =====================================================================
-- BANCO DO PAINEL DA WAL
-- Onde colar: Supabase > seu projeto > SQL Editor (menu da esquerda)
-- > New query > cole TUDO isto > clique em Run.
--
-- Pode rodar mais de uma vez sem medo: nada é duplicado nem apagado.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. QUEM É A DONA
-- Uma função pequena que responde "sim" só quando quem está logado
-- é o seu e-mail. Todas as trancas lá embaixo usam ela.
-- ---------------------------------------------------------------------
create or replace function public.eh_dona()
returns boolean
language sql
set search_path = ''
stable
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'waalmeireles@gmail.com'
$$;


-- ---------------------------------------------------------------------
-- 2. VÍDEOS DO PORTFÓLIO
-- Cada linha é um vídeo que aparece no site.
-- nicho: pet, tech, beleza, moda, fitness ou casa (os mesmos do site).
-- ordem: posição no site (o menor vem primeiro).
-- visivel: falso esconde o vídeo do site sem apagar.
-- exemplo: verdadeiro marca a linha de exemplo (ela nunca vai pro site
-- e não entra nas contas do painel).
-- ---------------------------------------------------------------------
create table if not exists public.videos (
  id         uuid primary key default gen_random_uuid(),
  titulo     text not null,
  link       text not null,
  nicho      text,
  formato    text,
  marca      text,
  destaque   text,
  ordem      integer not null default 0,
  visivel    boolean not null default true,
  exemplo    boolean not null default false,
  criado_em  timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 3. MARCAS (sua base de contatos de empresa)
-- situacao: lead, conversando, cliente ou parada.
-- origem: "painel" quando você cadastra, "site" quando chega pelo
-- formulário do portfólio.
-- ---------------------------------------------------------------------
create table if not exists public.marcas (
  id              uuid primary key default gen_random_uuid(),
  nome            text not null,
  instagram       text,
  email           text,
  telefone        text,
  situacao        text not null default 'lead'
                  check (situacao in ('lead', 'conversando', 'cliente', 'parada')),
  obs             text,
  ultimo_contato  date,
  origem          text not null default 'painel',
  exemplo         boolean not null default false,
  criado_em       timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 4. CALENDÁRIO
-- tipo: gravar, editar ou postar.  status: a fazer ou feito.
-- ---------------------------------------------------------------------
create table if not exists public.calendario (
  id         uuid primary key default gen_random_uuid(),
  titulo     text not null,
  marca      text,
  tipo       text not null default 'gravar'
             check (tipo in ('gravar', 'editar', 'postar')),
  data       date not null,
  status     text not null default 'a fazer'
             check (status in ('a fazer', 'feito')),
  exemplo    boolean not null default false,
  criado_em  timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 5. CAMPANHAS
-- tipo: Conteúdo ou Publicidade.
-- status segue o funil: Briefing, Roteiro, Aprovação Roteiro, Gravação,
-- Edição, Aprovado, Entregue.
-- qtd: quantos vídeos.  valor: valor total da campanha, em reais.
-- prazo: data de entrega (aparece sozinha no calendário).
-- pagamento: pendente ou pago.
-- ativa: falso quando a campanha já terminou.  favorita: a estrelinha.
-- ---------------------------------------------------------------------
create table if not exists public.campanhas (
  id         uuid primary key default gen_random_uuid(),
  campanha   text not null,
  cliente    text,
  tipo       text not null default 'Conteúdo'
             check (tipo in ('Conteúdo', 'Publicidade')),
  status     text not null default 'Briefing'
             check (status in ('Briefing', 'Roteiro', 'Aprovação Roteiro',
                               'Gravação', 'Edição', 'Aprovado', 'Entregue')),
  qtd        integer not null default 1 check (qtd >= 0),
  valor      numeric(12, 2) not null default 0 check (valor >= 0),
  prazo      date,
  pagamento  text not null default 'pendente'
             check (pagamento in ('pendente', 'pago')),
  ativa      boolean not null default true,
  favorita   boolean not null default false,
  exemplo    boolean not null default false,
  criado_em  timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 6. MARCADOS (o que você já marcou no checklist)
-- Cada item marcado vira uma linha com uma chave de texto,
-- por exemplo "checklist:capa:0". Desmarcou, a linha some.
-- ---------------------------------------------------------------------
create table if not exists public.marcados (
  chave          text primary key,
  atualizado_em  timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 7. VISITAS (as métricas do portfólio)
-- Uma linha por visita: quando, qual página e de onde a pessoa veio.
-- Não guarda nada de quem visitou: nem nome, nem IP, nem aparelho.
-- ---------------------------------------------------------------------
create table if not exists public.visitas (
  id      uuid primary key default gen_random_uuid(),
  data    timestamptz not null default now(),
  pagina  text,
  origem  text
);

create index if not exists visitas_data_idx on public.visitas (data);


-- ---------------------------------------------------------------------
-- 8. A TRANCA (RLS, Row Level Security)
-- Ligar o RLS faz o banco recusar TUDO, a não ser o que as regras
-- abaixo liberarem.
-- ---------------------------------------------------------------------
alter table public.videos     enable row level security;
alter table public.marcas     enable row level security;
alter table public.calendario enable row level security;
alter table public.campanhas  enable row level security;
alter table public.marcados   enable row level security;
alter table public.visitas    enable row level security;

-- Apaga as regras antigas com os mesmos nomes, pra poder rodar de novo.
drop policy if exists "dona faz tudo" on public.videos;
drop policy if exists "dona faz tudo" on public.marcas;
drop policy if exists "dona faz tudo" on public.calendario;
drop policy if exists "dona faz tudo" on public.campanhas;
drop policy if exists "dona faz tudo" on public.marcados;
drop policy if exists "dona faz tudo" on public.visitas;
drop policy if exists "site le videos visiveis" on public.videos;
drop policy if exists "formulario do site cria lead" on public.marcas;
drop policy if exists "site registra visita" on public.visitas;

-- 8a. Você, logada, lê e escreve tudo, em todas as tabelas.
create policy "dona faz tudo" on public.videos
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));
create policy "dona faz tudo" on public.marcas
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));
create policy "dona faz tudo" on public.calendario
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));
create policy "dona faz tudo" on public.campanhas
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));
create policy "dona faz tudo" on public.marcados
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));
create policy "dona faz tudo" on public.visitas
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));

-- 8b. EXCEÇÃO 1: o formulário do site pode CRIAR uma marca, e só como
-- lead vindo do site. Não pode ler, mudar nem apagar nada.
create policy "formulario do site cria lead" on public.marcas
  for insert to anon
  with check (
    situacao = 'lead'
    and origem = 'site'
    and exemplo = false
    and char_length(nome) between 1 and 120
    and coalesce(char_length(instagram), 0) <= 120
    and coalesce(char_length(email), 0) <= 160
    and coalesce(char_length(telefone), 0) <= 40
    and coalesce(char_length(obs), 0) <= 2000
  );

-- 8c. EXCEÇÃO 2: qualquer pessoa pode CRIAR uma visita. Não pode ler.
create policy "site registra visita" on public.visitas
  for insert to anon
  with check (
    coalesce(char_length(pagina), 0) <= 200
    and coalesce(char_length(origem), 0) <= 100
  );

-- 8d. A EXCEÇÃO QUE O SITE PRECISA PRA MOSTRAR OS VÍDEOS:
-- quem visita o portfólio não está logado. Pra o site conseguir
-- mostrar os vídeos que vêm do banco, quem não está logado pode LER
-- os vídeos, mas só os que estão visíveis e que não são exemplo.
-- Esses vídeos já são públicos no site de qualquer jeito.
-- Vídeo escondido (olhinho fechado) continua invisível pra eles.
create policy "site le videos visiveis" on public.videos
  for select to anon
  using (visivel = true and exemplo = false);

-- Permissões básicas por tipo de visitante. Quem decide linha por
-- linha são as regras acima; isto só abre a porta da tabela.
grant select, insert, update, delete on
  public.videos, public.marcas, public.calendario,
  public.campanhas, public.marcados, public.visitas
  to authenticated;
grant insert on public.marcas, public.visitas to anon;
grant select on public.videos to anon;


-- ---------------------------------------------------------------------
-- 9. UMA LINHA DE EXEMPLO EM CADA LISTA
-- Só entra se a tabela estiver vazia. Todas ficam marcadas como
-- exemplo: aparecem no painel com a etiqueta "exemplo", não vão pro
-- site e não entram nas contas. Depois é só apagar no painel.
-- ---------------------------------------------------------------------
insert into public.videos (titulo, link, nicho, formato, marca, destaque, ordem, visivel, exemplo)
select 'Exemplo: unboxing de produto', 'https://youtube.com/shorts/CODIGO-DO-VIDEO',
       'casa', 'Unboxing', 'Marca Exemplo', '10 mil views', 0, false, true
where not exists (select 1 from public.videos);

insert into public.marcas (nome, instagram, email, telefone, situacao, obs, ultimo_contato, exemplo)
select 'Marca Exemplo', '@marcaexemplo', 'contato@marcaexemplo.com', '(61) 90000-0000',
       'lead', 'Linha de exemplo: apague quando cadastrar a primeira marca de verdade.',
       current_date, true
where not exists (select 1 from public.marcas);

insert into public.calendario (titulo, marca, tipo, data, status, exemplo)
select 'Exemplo: gravar vídeo de unboxing', 'Marca Exemplo', 'gravar', current_date, 'a fazer', true
where not exists (select 1 from public.calendario);

insert into public.campanhas (campanha, cliente, tipo, status, qtd, valor, prazo, pagamento, ativa, favorita, exemplo)
select 'Campanha Exemplo', 'Marca Exemplo', 'Conteúdo', 'Roteiro', 1, 0,
       current_date + 5, 'pendente', true, false, true
where not exists (select 1 from public.campanhas);


-- ---------------------------------------------------------------------
-- 10. TRAZER OS VÍDEOS QUE JÁ ESTÃO NO SEU SITE (recomendado)
-- São os 36 vídeos que o portfólio mostra hoje, na mesma ordem.
-- Sem isto, no momento em que você cadastrar o primeiro vídeo no
-- painel, o site passaria a mostrar só ele.
-- Cada vídeo só entra se o link ainda não estiver na tabela.
-- ---------------------------------------------------------------------
insert into public.videos (titulo, link, nicho, ordem, visivel)
select v.titulo, 'https://youtube.com/shorts/' || v.codigo, v.nicho, v.ordem, true
from (values
  ('Zello',                  'fakajTL3QMs', 'pet',      1),
  ('Caminha pet',            'VvM_MS2WxFU', 'pet',      2),
  ('Petlove',                '1yIftqfrV_Y', 'pet',      3),
  ('Escova pet',             'GiwmgI7-PXM', 'pet',      4),
  ('Petlove',                'gc6kH5LHRQc', 'pet',      5),
  ('PipiCat',                'CP-JMoZuXYU', 'pet',      6),
  ('Do 0 ao UGC de sucesso', 'JkhCrqleRK8', 'tech',     7),
  ('TIM',                    '3B81k7VlwFY', 'tech',     8),
  ('Temu',                   'NoQzk3mM3AI', 'tech',     9),
  ('Oral-B',                 'v8RpPHQMduw', 'tech',    10),
  ('Added Today',            '4xpyiO1wHPM', 'tech',    11),
  ('Magalu',                 'iabbFYll5q0', 'tech',    12),
  ('Magic Retouch L’Oréal',  'PhUWzRETWTg', 'beleza',  13),
  ('Be Colonia',             'ifZwQHy6yaQ', 'beleza',  14),
  ('Ctrl Mind',              'Ei3_zxzIAPM', 'beleza',  15),
  ('Giovanna Baby',          'Bk5kMD19Avw', 'beleza',  16),
  ('AVON',                   'q2jtLiXIZtw', 'beleza',  17),
  ('Eudora Siàge',           'ePopqNuTiuY', 'beleza',  18),
  ('Deliriyou',              'E0QHFEky6xM', 'moda',    19),
  ('Chico Rei',              'AIYW4rlo98Q', 'moda',    20),
  ('Deliriyou',              '0q9VntV8B9U', 'moda',    21),
  ('Pulse',                  'HnlGDlit3e8', 'moda',    22),
  ('Pijama Julia Gontijo',   'Jc1suxVcuIM', 'moda',    23),
  ('Pangeia',                'huw3lz7NjRM', 'moda',    24),
  ('Magnésio',               'QKdrNRsROTI', 'fitness', 25),
  ('Rainoah',                'BNogj8TkRsY', 'fitness', 26),
  ('Projeto Fitness',        'tZxAKnlXM0w', 'fitness', 27),
  ('Renova Be',              'X4Uv87rsRno', 'fitness', 28),
  ('Biodharma',              '_sw_rBXWS_M', 'fitness', 29),
  ('FTW',                    'WKv3pxkpkag', 'fitness', 30),
  ('Coala',                  'l8UiAcPKpV0', 'casa',    31),
  ('Coala',                  'TMEBFepWNY4', 'casa',    32),
  ('Coala',                  'awSD6Y6rG5U', 'casa',    33),
  ('Coala',                  'P3SWyk5fsws', 'casa',    34),
  ('Arranhador Gato',        'CT_85V7liCs', 'casa',    35),
  ('Magalu',                 'JOxh4wKRQxY', 'casa',    36)
) as v(titulo, codigo, nicho, ordem)
where not exists (
  select 1 from public.videos x where x.link = 'https://youtube.com/shorts/' || v.codigo
);


-- ---------------------------------------------------------------------
-- 11. TRANSCRIÇÕES (aba Transcrições do painel)
-- Vídeos de referência com link, roteiro (transcrição) e observações.
-- Só você lê e escreve.
-- ---------------------------------------------------------------------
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
alter table public.transcricoes enable row level security;
drop policy if exists "dona faz tudo" on public.transcricoes;
create policy "dona faz tudo" on public.transcricoes
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));
grant select, insert, update, delete on public.transcricoes to authenticated;


-- ---------------------------------------------------------------------
-- 12. CUPONS (aba Cupons do painel, aparecem no link da bio)
-- O link da bio só lê os cupons ativos e dentro da validade.
-- ---------------------------------------------------------------------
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
create policy "dona faz tudo" on public.cupons
  for all to authenticated using ((select public.eh_dona())) with check ((select public.eh_dona()));
create policy "bio le cupons ativos" on public.cupons
  for select to anon
  using (ativo = true and (validade is null or validade >= current_date));
grant select, insert, update, delete on public.cupons to authenticated;
grant select on public.cupons to anon;


-- ---------------------------------------------------------------------
-- 13. AVISAR O SITE QUE O BANCO MUDOU
-- Faz o Supabase reler as tabelas na hora, sem esperar.
-- ---------------------------------------------------------------------
notify pgrst, 'reload schema';
