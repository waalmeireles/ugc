/* =========================================================
   PORTFÓLIO LIGADO AO PAINEL
   1. Vídeos: lê a tabela "videos" e monta a vitrine com o que está no painel.
      Só se o banco não responder o site usa a lista reserva do index.html.
   2. Formulário de contato: grava o recado na tabela "marcas", como Lead.
   3. Visitas: grava uma linha na tabela "visitas" (quando, qual página e de onde veio).
      Não usa nenhum serviço de fora e não guarda nada de quem visitou.
   ========================================================= */
(function () {
  'use strict';
  const banco = window.banco;

  /* ---------- 1. Vídeos ---------- */
  const NICHOS_DO_SITE = ['pet', 'tech', 'beleza', 'moda', 'fitness', 'casa'];
  const codigoYoutube = (link) => {
    const m = String(link || '').match(/(?:shorts\/|watch\?v=|youtu\.be\/|embed\/)([\w-]{11})/);
    return m ? m[1] : '';
  };

  /* O que está no painel é o que aparece no site, toda vez que a página abre.
     Só se o banco não responder é que o site usa a lista reserva do index.html. */
  async function carregaVideos() {
    const site = window.siteUGC;
    if (!site) return;
    if (!banco) { site.usaReserva(); return; }
    try {
      /* visitantes só recebem os vídeos visíveis e que não são exemplo (trancas do banco);
         o filtro abaixo garante o mesmo quando quem abre o site é você, logada */
      const { data, error } = await banco.from('videos').select('titulo,marca,link,nicho,destaque,ordem,visivel,exemplo,criado_em');
      if (error || !Array.isArray(data)) { site.usaReserva(); return; }
      const lista = data
        .filter((v) => v.visivel !== false && !v.exemplo && NICHOS_DO_SITE.includes(v.nicho) && codigoYoutube(v.link))
        .sort((a, b) => (Number(a.ordem) || 0) - (Number(b.ordem) || 0) || String(a.criado_em || '').localeCompare(String(b.criado_em || '')))
        .map((v) => ({ nicho: v.nicho, nome: v.titulo || v.marca || '', video: codigoYoutube(v.link), destaque: v.destaque || '' }));
      site.montaDoBanco(lista);
    } catch (_) { site.usaReserva(); }
  }

  /* ---------- 2. Formulário de contato ---------- */
  function ligaFormulario() {
    const form = document.getElementById('form-contato');
    if (!form) return;
    const aviso = form.querySelector('.form-aviso');
    const botao = form.querySelector('button[type="submit"]');
    const diz = (texto, tipo) => { aviso.textContent = texto; aviso.className = 'form-aviso ' + (tipo || ''); };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const campo = (nome) => (form.elements[nome] ? form.elements[nome].value.trim() : '');
      if (campo('site')) { form.reset(); diz('Recebi! Te respondo rapidinho ✦', 'ok'); return; } /* robô */
      const nome = campo('nome');
      const email = campo('email');
      const telefone = campo('telefone');
      if (!nome) { diz('Escreve o nome da marca ou empresa, por favor.', 'erro'); form.elements.nome.focus(); return; }
      if (!email && !telefone) { diz('Deixa um e-mail ou um WhatsApp para eu conseguir te responder.', 'erro'); form.elements.email.focus(); return; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { diz('Esse e-mail parece incompleto. Confere pra mim?', 'erro'); form.elements.email.focus(); return; }
      if (!banco) { diz('Não consegui enviar agora. Me chama no WhatsApp que eu respondo rapidinho!', 'erro'); return; }

      botao.disabled = true;
      diz('Enviando...');
      const hoje = new Date();
      const dia = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
      try {
        const { error } = await banco.from('marcas').insert({
          nome: nome.slice(0, 120),
          instagram: campo('instagram').slice(0, 120) || null,
          email: email.slice(0, 160) || null,
          telefone: telefone.slice(0, 40) || null,
          obs: campo('mensagem').slice(0, 1500) || null,
          situacao: 'lead',
          origem: 'site',
          ultimo_contato: dia
        });
        if (error) throw error;
        form.reset();
        diz('Recebi! Te respondo rapidinho ✦', 'ok');
      } catch (_) {
        diz('Não consegui enviar agora. Me chama no WhatsApp que eu respondo rapidinho!', 'erro');
      } finally {
        botao.disabled = false;
      }
    });
  }

  /* ---------- 3. Visitas ---------- */
  function deOndeVeio() {
    const params = new URLSearchParams(location.search);
    const marcado = params.get('utm_source') || params.get('ref') || params.get('origem');
    const NOMES = [
      [/instagram|^ig$/i, 'Instagram'], [/tiktok/i, 'TikTok'], [/google/i, 'Google'], [/bing/i, 'Bing'],
      [/facebook|^fb$/i, 'Facebook'], [/youtube/i, 'YouTube'], [/whatsapp|wa\.me/i, 'WhatsApp'],
      [/linkedin|lnkd/i, 'LinkedIn'], [/threads/i, 'Threads'], [/^bio$|biosite|linkinbio/i, 'Link da bio']
    ];
    const traduz = (texto) => { const achou = NOMES.find(([re]) => re.test(texto)); return achou ? achou[1] : null; };
    if (marcado) return (traduz(marcado) || marcado).slice(0, 100);
    if (!document.referrer) return 'Direto';
    let ref;
    try { ref = new URL(document.referrer); } catch (_) { return 'Direto'; }
    if (ref.origin === location.origin) {
      /* veio de outra página sua: o link da bio fica na raiz do mesmo endereço */
      if (ref.pathname === '/' || ref.pathname === '/index.html') return 'Link da bio';
      if (ref.pathname.startsWith('/artistico')) return 'Portfólio artístico';
      return null; /* andou dentro do próprio portfólio: não conta de novo */
    }
    return (traduz(ref.hostname) || ref.hostname.replace(/^www\./, '')).slice(0, 100);
  }

  function registraVisita() {
    if (!banco) return;
    try {
      if (localStorage.getItem('wal-nao-contar-visita')) return; /* o seu navegador não conta */
      const chave = 'wal-visita:' + location.pathname;
      if (sessionStorage.getItem(chave)) return; /* recarregar a página não conta duas vezes */
      sessionStorage.setItem(chave, '1');
    } catch (_) { /* navegador sem armazenamento: conta normalmente */ }
    const origem = deOndeVeio();
    if (origem === null) return;
    banco.from('visitas').insert({ pagina: location.pathname.slice(0, 200), origem }).then(() => {}, () => {});
  }

  ligaFormulario();
  carregaVideos();
  registraVisita();
})();
