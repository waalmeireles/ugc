-- =====================================================================
-- TESTE DA TRANCA (RLS)
-- Rode DEPOIS do banco.sql, no mesmo lugar: SQL Editor > New query.
-- Este teste finge ser um visitante qualquer, sem login, e tenta mexer
-- nos seus dados. No fim desfaz tudo (rollback): nada fica gravado.
--
-- Rode um bloco de cada vez: selecione só as linhas do bloco e
-- clique em Run.
-- =====================================================================


-- TESTE 1: um visitante tenta LER as suas marcas.
-- Resultado certo: o número 0 (zero), mesmo tendo marcas na tabela.
begin;
set local role anon;
select count(*) as marcas_que_o_visitante_ve from public.marcas;
rollback;


-- TESTE 2: um visitante tenta LER as visitas, o calendário e as campanhas.
-- Resultado certo: 0, 0 e 0.
begin;
set local role anon;
select
  (select count(*) from public.visitas)    as visitas,
  (select count(*) from public.calendario) as calendario,
  (select count(*) from public.campanhas)  as campanhas;
rollback;


-- TESTE 3: um visitante tenta se cadastrar como CLIENTE (e não como lead).
-- Resultado certo: ERRO, com a frase "new row violates row-level
-- security policy". O erro aqui é a prova de que a tranca funciona.
begin;
set local role anon;
insert into public.marcas (nome, situacao, origem) values ('Teste', 'cliente', 'site');
rollback;


-- TESTE 4: o formulário do site cadastrando um lead.
-- Resultado certo: funciona ("Success. No rows returned").
-- O rollback no fim desfaz, então nada fica na sua base.
begin;
set local role anon;
insert into public.marcas (nome, situacao, origem) values ('Teste do formulário', 'lead', 'site');
rollback;


-- TESTE 5: um visitante tenta APAGAR os seus vídeos.
-- Resultado certo: ERRO "permission denied for table videos"
-- (ou "0 rows"). Os dois querem dizer que nada foi apagado.
begin;
set local role anon;
delete from public.videos;
rollback;
