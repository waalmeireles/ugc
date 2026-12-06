/* =========================================================
   LIGAÇÃO COM O BANCO (Supabase)
   O endereço e a chave pública ficam só aqui, e todas as páginas usam este arquivo.
   A chave pública pode ficar no site: quem protege os dados são as trancas (RLS)
   do banco.sql. A chave secreta NUNCA entra em arquivo nenhum.
   Antes deste arquivo, a página precisa carregar o Supabase:
   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
   ========================================================= */
(function () {
  'use strict';
  var URL_DO_PROJETO = 'https://vjfrzlazvsjnbhbugtwu.supabase.co';
  var CHAVE_PUBLICA = 'sb_publishable_v3B4z1n1D1Ig8dUJLAePMA_b6OjL3GQ';

  /* Se o Supabase não carregou (internet fora, por exemplo), window.banco fica vazio
     e cada página segue funcionando do jeito dela, sem quebrar. */
  window.banco = (window.supabase && typeof window.supabase.createClient === 'function')
    ? window.supabase.createClient(URL_DO_PROJETO, CHAVE_PUBLICA)
    : null;
})();
