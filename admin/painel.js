/* =========================================================
   PAINEL DA WAL: funcionamento
   Lê e grava no Supabase (ligação em ../js/banco.js).
   Regra de ouro: se faltar uma tabela ou um campo no banco, o painel
   avisa no topo e continua funcionando no resto.
   ========================================================= */
(async function () {
  'use strict';

  const banco = window.banco;
  const LOGIN = '../login/';

  /* ---------- 1. PRIMEIRA COISA: conferir a sessão ----------
     A página nasce escondida (body hidden) e só aparece depois daqui. */
  if (!banco) {
    falhaGeral('Não consegui carregar a ligação com o banco. Confira a internet e recarregue a página.');
    return;
  }
  let sessao = null;
  try {
    const { data } = await banco.auth.getSession();
    sessao = data && data.session;
  } catch (_) { /* sem internet: trata como sem sessão */ }
  if (!sessao) { location.replace(LOGIN); return; }
  banco.auth.onAuthStateChange((evento, s) => { if (evento === 'SIGNED_OUT' || !s) location.replace(LOGIN); });
  document.body.hidden = false;

  function falhaGeral(texto) {
    document.body.innerHTML = `<div class="falha-geral cartao"><p>${texto}</p><p><a class="botao principal" href="${LOGIN}">Ir para o login</a></p></div>`;
    document.body.hidden = false;
  }

  /* ---------- 2. AJUDANTES ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
  const moeda = (v) => num(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const semAcento = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

  /* datas sempre no horário local, no formato AAAA-MM-DD */
  const isoLocal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const hojeISO = () => isoLocal(new Date());
  const paraData = (iso) => { const [a, m, d] = String(iso).slice(0, 10).split('-').map(Number); return new Date(a, (m || 1) - 1, d || 1); };
  const diasEntre = (deISO, ateISO) => Math.round((paraData(ateISO) - paraData(deISO)) / 86400000);
  const dataBR = (iso) => { if (!iso) return ''; const [a, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}/${a}`; };
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  /* ícones de traço */
  const ICONES = {
    portfolio: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    marcas: '<path d="M3 21V8l6-4 6 4v13"/><path d="M15 21V11l6 3v7"/><path d="M7 10h4M7 14h4M7 18h4"/>',
    calendario: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    campanhas: '<path d="M3 11v2a1 1 0 0 0 1 1h3l6 5V5L7 10H4a1 1 0 0 0-1 1z"/><path d="M17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/>',
    checklist: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
    sair: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 8l-4 4 4 4M6 12h11"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    baixar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    busca: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    olhoFechado: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    editar: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m14 6 4 4"/>',
    apagar: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    alca: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
    estrela: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
    externo: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    conversa: '<path d="M4 20l1.5-4A8 8 0 1 1 9 19.5L4 20z"/>',
    esquerda: '<path d="M15 5l-7 7 7 7"/>',
    direita: '<path d="M9 5l7 7-7 7"/>',
    fechar: '<path d="M6 6l12 12M18 6 6 18"/>',
    play: '<path d="M7 5v14l12-7z"/>',
    transcricao: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    cupom: '<path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5z"/><path d="M14 5v2M14 11v2M14 17v2"/>',
    pagamentos: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
    sites: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    artistico: '<path d="M5 4h14v6.5a7 7 0 0 1-14 0z"/><path d="M8.5 9h2M13.5 9h2M9.5 13.5a3.5 3.5 0 0 0 5 0"/>',
    varinha: '<path d="M4 20 15 9"/><path d="M17 3v3M15.5 4.5h3M20 8v2M19 9h2M12 4v1.5M11.25 4.75h1.5"/>'
  };
  const ic = (nome) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONES[nome] || ''}</svg>`;
  $$('[data-icone]').forEach((el) => { el.outerHTML = ic(el.dataset.icone); });

  /* desenhos coloridos: gatinhos e varinha mágica */
  const ESTRELA = (x, y, r, cor) => `<path fill="${cor}" d="M${x} ${y - r}C${x + r * .12} ${y - r * .3} ${x + r * .3} ${y - r * .12} ${x + r} ${y}C${x + r * .3} ${y + r * .12} ${x + r * .12} ${y + r * .3} ${x} ${y + r}C${x - r * .12} ${y + r * .3} ${x - r * .3} ${y + r * .12} ${x - r} ${y}C${x - r * .3} ${y - r * .12} ${x - r * .12} ${y - r * .3} ${x} ${y - r}Z"/>`;
  /* OS TRÊS GATINHOS DA WAL: Orfeu (preto), Sirius (branco com manchas bege) e Mavee (cinza).
     Cada um tem as suas cores; os desenhos são os mesmos, só trocam as cores. */
  const GATOS = {
    orfeu:  { corpo: '#2b2623', linha: '', traco: '#fbf7ea', bigode: '#fbf7ea', dedos: '#5a524d', manchasCara: '', manchasCostas: '' },
    mavee:  { corpo: '#8f8a86', linha: '', traco: '#3b3431', bigode: '#3b3431', dedos: '#6f6a66',
      manchasCara: '<path d="M41 13.5l1.2 6M45 12.5v7M49 13.5l-1.2 6" stroke="#706a66" stroke-width="1.7" stroke-linecap="round"/>',
      manchasCostas: '<path d="M27 40q8 3 16 0M25 48q10 3.5 20 0" stroke="#77716d" stroke-width="2" fill="none" stroke-linecap="round"/>' },
    sirius: { corpo: '#fdf9f1', linha: '#c9b39b', traco: '#4A3324', bigode: '#4A3324', dedos: '#c9b39b',
      manchasCara: '<path fill="#d9b38c" d="M21 6.5 33 18c-6 1.6-10.5 5-13.6 10.5C17.6 21 18 13 21 6.5Z"/><ellipse cx="60" cy="25" rx="6.5" ry="4.5" fill="#d9b38c"/>',
      manchasCostas: '<path fill="#d9b38c" d="M22 15 29 24c-4 1.5-6.5 4-8 7.5L19 15Z"/><ellipse cx="40" cy="52" rx="9" ry="7.5" fill="#d9b38c"/>' }
  };
  /* gatinho espiando por cima da faixa, com as patinhas na borda */
  const gatoEspia = (g) => {
    const c = GATOS[g];
    const cabeca = 'M17 46C13 30 15 18 21 6l12 12c8-3 16-3 24 0L69 6c6 12 8 24 4 40Z';
    const contorno = c.linha ? `stroke="${c.linha}" stroke-width="1.4"` : '';
    return `<svg viewBox="0 0 90 58">
      <path fill="${c.corpo}" d="${cabeca}"/>
      ${c.manchasCara}
      ${c.linha ? `<path fill="none" ${contorno} stroke-linejoin="round" d="${cabeca}"/>` : ''}
      <path fill="#f2b8a0" d="M23 13l7 7-6 2zM67 13l-7 7 6 2z"/>
      <circle cx="31" cy="37" r="4" fill="#f2b8a0" opacity=".55"/><circle cx="59" cy="37" r="4" fill="#f2b8a0" opacity=".55"/>
      <path d="M30 30q4 3.5 8 0M52 30q4 3.5 8 0" stroke="${c.traco}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path fill="#f2b8a0" d="M42.5 34h5l-2.5 3z"/>
      <path d="M45 37v2.2q-2.5 2.3-5 .3M45 39.2q2.5 2.3 5 .3" stroke="${c.traco}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <path d="M8 33l14 3M8 39l14 0M82 33l-14 3M82 39l-14 0" stroke="${c.bigode}" stroke-width="1.1" stroke-linecap="round" opacity=".55"/>
      <ellipse cx="27" cy="50" rx="9" ry="6" fill="${c.corpo}" ${contorno}/><ellipse cx="63" cy="50" rx="9" ry="6" fill="${c.corpo}" ${contorno}/>
      <path d="M24 52v-3M28 52v-3M60 52v-3M64 52v-3" stroke="${c.dedos}" stroke-width="1.2" stroke-linecap="round"/>
    </svg>`;
  };
  /* gatinho sentado de costas, com o rabinho enrolado, olhando os brilhos */
  const gatoSentado = (g) => {
    const c = GATOS[g];
    const corpo = 'M14 70c-5-15-2-29 8-36l-3-19 10 9c4-1.5 8-1.5 12 0l10-9-3 19c10 7 13 21 8 36Z';
    return `<svg viewBox="0 0 70 74">
      ${c.linha ? `<path d="M50 66c14-1 17-15 9-22" stroke="${c.linha}" stroke-width="8.4" fill="none" stroke-linecap="round"/>` : ''}
      <path d="M50 66c14-1 17-15 9-22" stroke="${c.corpo}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path fill="${c.corpo}" d="${corpo}"/>
      ${c.manchasCostas}
      ${c.linha ? `<path fill="none" stroke="${c.linha}" stroke-width="1.4" stroke-linejoin="round" d="${corpo}"/>` : ''}
      <path fill="#f2b8a0" d="M22 21l5 5-4 1.5zM48 21l-5 5 4 1.5z"/>
      <ellipse cx="35" cy="72" rx="24" ry="2.5" fill="#000" opacity=".15"/>
    </svg>`;
  };
  const DESENHOS = {
    espiaOrfeu: gatoEspia('orfeu'), espiaSirius: gatoEspia('sirius'), espiaMavee: gatoEspia('mavee'),
    sentadoOrfeu: gatoSentado('orfeu'), sentadoSirius: gatoSentado('sirius'), sentadoMavee: gatoSentado('mavee'),
    /* varinha mágica com estrela e brilhos */
    varinha: `<svg viewBox="0 0 64 64">
      <path d="M10 56 38 28" stroke="#4A3324" stroke-width="5" stroke-linecap="round"/>
      <path d="M10 56l6-6" stroke="#D2691E" stroke-width="5" stroke-linecap="round"/>
      <path d="M33 33l5-5" stroke="#c9a24a" stroke-width="5" stroke-linecap="round"/>
      <path fill="#c9a24a" stroke="#a8842f" stroke-width="1" stroke-linejoin="round" d="M44 8l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L44 26.6l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2Z"/>
      ${ESTRELA(58, 34, 4, '#D2691E')}${ESTRELA(26, 14, 3.5, '#c9a24a')}${ESTRELA(56, 50, 2.6, '#c9a24a')}
    </svg>`
  };
  $$('[data-desenho]').forEach((el) => { el.innerHTML = DESENHOS[el.dataset.desenho] || ''; });

  /* saudação de acordo com a hora, e uma frase criativa diferente a cada dia */
  (function boasVindas() {
    const h = new Date().getHours();
    const oi = h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const FRASES = [
      'Hoje é dia de transformar ideia em vídeo.',
      'Um roteiro de cada vez, com uma pitada de magia.',
      'Sua criatividade é o seu superpoder.',
      'Cria, grava, edita e brilha.',
      'Toda ideia boa começa pequenininha.',
      'Arte é deixar o mundo do seu jeitinho.',
      'Seu jeito de contar histórias é único.',
      'Respira, cria e confia no processo.'
    ];
    const dia = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
    $('#saudacao').innerHTML = `${oi}, Wal <span class="estrelinha" aria-hidden="true">✦</span>`;
    $('#frase').textContent = FRASES[dia % FRASES.length];
  })();

  /* recado rápido no rodapé da tela */
  let recadoTempo;
  function recado(texto, erro) {
    const el = $('#recado');
    el.textContent = texto;
    el.className = 'recado' + (erro ? ' erro' : '');
    el.hidden = false;
    clearTimeout(recadoTempo);
    recadoTempo = setTimeout(() => { el.hidden = true; }, erro ? 6000 : 2600);
  }

  /* ---------- 3. CONVERSA COM O BANCO (sem nunca derrubar o painel) ---------- */
  const faltas = new Map(); /* tabela -> texto do aviso */

  function explicaErro(tabela, erro) {
    const codigo = String((erro && erro.code) || '');
    const msg = String((erro && erro.message) || '');
    const campo = (msg.match(/column\s+"?([\w.]+)"?/i) || msg.match(/'([\w]+)' column/i) || [])[1];
    if (codigo === '42P01' || codigo === 'PGRST205' || /does not exist|could not find the table/i.test(msg) && !campo) {
      return { falta: true, texto: `A tabela "${tabela}" não existe no banco.` };
    }
    if (codigo === '42703' || codigo === 'PGRST204' || campo) {
      return { falta: true, texto: `Falta um campo na tabela "${tabela}"${campo ? `: "${campo.split('.').pop()}"` : ''}.` };
    }
    if (codigo === '42501' || /permission|row-level security/i.test(msg)) {
      return { falta: false, texto: `O banco não deixou mexer na tabela "${tabela}". Confira se você está logada com waalmeireles@gmail.com e se o banco.sql foi rodado.` };
    }
    if (/jwt|token/i.test(msg) || (erro && erro.status === 401)) {
      return { falta: false, sessao: true, texto: 'A sua sessão expirou. Entre de novo.' };
    }
    if (/fetch|network|failed to/i.test(msg)) {
      return { falta: false, texto: 'Sem conexão com o banco. Confira a internet.' };
    }
    return { falta: false, texto: `Não deu certo na tabela "${tabela}". Tente de novo.` };
  }

  function mostraAvisos() {
    const el = $('#avisos');
    if (!faltas.size) { el.hidden = true; el.innerHTML = ''; return; }
    el.innerHTML = `<strong>Faltou alguma coisa no banco de dados</strong>
      <ul>${[...faltas.values()].map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <p>O resto do painel continua funcionando. Para resolver, rode de novo o arquivo ${[...faltas.keys()].every((t) => t === 'sites') ? 'sites.sql' : [...faltas.keys()].every((t) => t === 'videos_vistos') ? 'videos_vistos.sql' : [...faltas.keys()].every((t) => t.startsWith('artistico')) ? 'artistico.sql' : 'banco.sql'} no Supabase (SQL Editor) e recarregue esta página.</p>`;
    el.hidden = false;
  }

  /* O Supabase entrega no máximo 1000 linhas por vez, então a leitura vai buscando
     de 1000 em 1000 até trazer tudo. */
  async function ler(tabela, montaConsulta) {
    const PAGINA = 1000;
    try {
      let todas = [];
      for (let de = 0; ; de += PAGINA) {
        let consulta = banco.from(tabela).select('*');
        if (montaConsulta) consulta = montaConsulta(consulta);
        const { data, error } = await consulta.range(de, de + PAGINA - 1);
        if (error) throw error;
        todas = todas.concat(data || []);
        if (!data || data.length < PAGINA) break;
      }
      faltas.delete(tabela);
      mostraAvisos();
      return todas;
    } catch (erro) {
      const e = explicaErro(tabela, erro);
      if (e.sessao) { location.replace(LOGIN); return null; }
      faltas.set(tabela, e.texto);
      mostraAvisos();
      return null;
    }
  }

  /* grava (insere, altera ou apaga). Devolve true se deu certo. */
  async function grava(tabela, acao, valores, id) {
    try {
      let q = banco.from(tabela);
      if (acao === 'inserir') q = q.insert(valores);
      else if (acao === 'alterar') q = q.update(valores).eq('id', id);
      else if (acao === 'apagar') q = q.delete().eq('id', id);
      const { error } = await q;
      if (error) throw error;
      return true;
    } catch (erro) {
      const e = explicaErro(tabela, erro);
      if (e.falta) { faltas.set(tabela, e.texto); mostraAvisos(); }
      recado(e.texto, true);
      return false;
    }
  }

  /* ---------- 4. DADOS ---------- */
  const dados = { videos: null, marcas: null, calendario: null, campanhas: null, transcricoes: null, cupons: null, visitas: null, marcados: new Set(), site: null, sites: null, vistos: null,
    art: { eventos: null, empresas: null } };
  /* visitas do portfólio artístico (as outras são do portfólio UGC) */
  const eArtistico = (v) => String(v.pagina || '').startsWith('/artistico');

  /* CONTEÚDO DO SITE: lê a parte "SEUS DADOS" do index.html do portfólio
     (vídeos, perfis e views do UGC Canvas). Assim o painel mostra exatamente
     o que está no site, sem copiar nada à mão. Se não conseguir, a aba só
     avisa nessa parte. */
  async function carregaSite() {
    try {
      const r = await fetch('../index.html', { cache: 'no-store' });
      if (!r.ok) throw new Error('sem index');
      const html = await r.text();
      const ini = html.indexOf('const MARCAS');
      const fim = html.lastIndexOf('/*', html.indexOf('A PARTIR DAQUI É O FUNCIONAMENTO'));
      if (ini < 0 || fim <= ini) throw new Error('formato mudou');
      const pega = new Function(html.slice(ini, fim) + `
        return { TRABALHOS: typeof TRABALHOS !== 'undefined' ? TRABALHOS : [],
                 PERFIS_CANVAS: typeof PERFIS_CANVAS !== 'undefined' ? PERFIS_CANVAS : [],
                 VIDEOS_CANVAS: typeof VIDEOS_CANVAS !== 'undefined' ? VIDEOS_CANVAS : [] };`);
      dados.site = pega();
    } catch (_) { dados.site = null; }
  }

  async function carregaVisitas() {
    const inicio = new Date(); inicio.setHours(0, 0, 0, 0); inicio.setDate(inicio.getDate() - 13);
    dados.visitas = await ler('visitas', (q) => q.gte('data', inicio.toISOString()).order('data'));
    const eTeste = (v) => v.pagina === '/teste-claude' || v.pagina === '/artistico/teste-claude' || v.origem === 'teste-claude';
    /* apaga as visitas de teste que o Claude fez ao conferir o banco e o site */
    if (dados.visitas && dados.visitas.some(eTeste)) {
      try { await banco.from('visitas').delete().or('pagina.eq./teste-claude,pagina.eq./artistico/teste-claude,origem.eq.teste-claude'); } catch (_) {}
      dados.visitas = dados.visitas.filter((v) => !eTeste(v));
    }
  }
  async function carregaMarcados() {
    const linhas = await ler('marcados');
    dados.marcados = new Set((linhas || []).map((l) => l.chave));
  }
  const CARREGA = {
    videos: async () => { dados.videos = await ler('videos'); },
    marcas: async () => { dados.marcas = await ler('marcas'); },
    calendario: async () => { dados.calendario = await ler('calendario'); },
    campanhas: async () => { dados.campanhas = await ler('campanhas'); },
    transcricoes: async () => { dados.transcricoes = await ler('transcricoes'); },
    cupons: async () => { dados.cupons = await ler('cupons'); },
    sites: async () => { dados.sites = await ler('sites'); },
    vistos: async () => { dados.vistos = await ler('videos_vistos', (q) => q.order('data')); },
    art_eventos: async () => { dados.art.eventos = await ler('artistico_eventos'); },
    art_empresas: async () => { dados.art.empresas = await ler('artistico_empresas'); },
    visitas: carregaVisitas,
    marcados: carregaMarcados,
    site: carregaSite
  };
  const recarrega = async (...tabelas) => { await Promise.all(tabelas.map((t) => CARREGA[t]())); desenha(); };

  /* ---------- 5. JANELA DE FORMULÁRIO (usada em todas as abas) ---------- */
  function janela({ titulo, corpo, larga, aoAbrir }) {
    const d = document.createElement('dialog');
    d.className = 'janela' + (larga ? ' larga' : '');
    d.innerHTML = `<div class="janela-cabeca"><h2>${esc(titulo)}</h2>
      <button type="button" class="icone-botao" data-fecha aria-label="Fechar">${ic('fechar')}</button></div>${corpo}`;
    document.body.appendChild(d);
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-fecha]')) d.close(); });
    d.showModal();
    if (aoAbrir) aoAbrir(d);
    return d;
  }

  /* campos: [{ nome, rotulo, tipo, opcoes:[[valor, texto]], obrigatorio, meia, dica, sugestoes, passo }] */
  function formulario({ titulo, campos, valores = {}, aoSalvar, aoApagar, textoApagar }) {
    const htmlCampo = (c) => {
      const v = valores[c.nome];
      const id = 'f-' + c.nome;
      const req = c.obrigatorio ? ' required' : '';
      let entrada;
      if (c.tipo === 'select') {
        entrada = `<select class="campo" id="${id}" name="${c.nome}"${req}>${c.opcoes.map(([valor, texto]) =>
          `<option value="${esc(valor)}"${String(v ?? c.padrao ?? '') === String(valor) ? ' selected' : ''}>${esc(texto)}</option>`).join('')}</select>`;
      } else if (c.tipo === 'textarea') {
        entrada = `<textarea class="campo" id="${id}" name="${c.nome}"${req}>${esc(v ?? '')}</textarea>`;
      } else if (c.tipo === 'caixa') {
        return `<label class="caixa${c.meia ? ' meia' : ''}"><input type="checkbox" name="${c.nome}"${(v ?? c.padrao) ? ' checked' : ''}> ${esc(c.rotulo)}</label>`;
      } else {
        const lista = c.sugestoes ? ` list="${id}-lista"` : '';
        entrada = `<input class="campo" id="${id}" name="${c.nome}" type="${c.tipo || 'text'}"${c.passo ? ` step="${c.passo}" min="0"` : ''}${lista} value="${esc(v ?? c.padrao ?? '')}"${c.placeholder ? ` placeholder="${esc(c.placeholder)}"` : ''}${req}>`
          + (c.sugestoes ? `<datalist id="${id}-lista">${c.sugestoes.map((s) => `<option value="${esc(s)}">`).join('')}</datalist>` : '');
      }
      return `<label class="${c.meia ? 'meia' : ''}" for="${id}">${esc(c.rotulo)}${c.obrigatorio ? ' *' : ''}${entrada}${c.dica ? `<span class="dica-campo">${esc(c.dica)}</span>` : ''}</label>`;
    };
    const corpo = `<form novalidate>
      <div class="janela-corpo"><p class="erro-janela" hidden></p><div class="campos">${campos.map(htmlCampo).join('')}</div></div>
      <div class="janela-pe">
        ${aoApagar ? `<button type="button" class="botao perigo" data-apaga>${ic('apagar')} Apagar</button>` : ''}
        <button type="button" class="botao" data-fecha>Cancelar</button>
        <button type="submit" class="botao principal">Salvar</button>
      </div></form>`;
    const d = janela({ titulo, corpo });
    const form = $('form', d);
    const erroEl = $('.erro-janela', d);
    const primeiro = $('input:not([type=checkbox]),select,textarea', form);
    if (primeiro) primeiro.focus();

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const saida = {};
      for (const c of campos) {
        const el = form.elements[c.nome];
        if (c.tipo === 'caixa') { saida[c.nome] = el.checked; continue; }
        let v = el.value.trim();
        if (c.obrigatorio && !v) { erroEl.textContent = `Preencha o campo "${c.rotulo}".`; erroEl.hidden = false; el.focus(); return; }
        if (c.tipo === 'number') v = v === '' ? (c.padrao ?? null) : num(v.replace(',', '.'));
        else if (v === '') v = null;
        saida[c.nome] = v;
      }
      const botao = $('button[type=submit]', form);
      botao.disabled = true;
      const ok = await aoSalvar(saida);
      botao.disabled = false;
      if (ok) d.close();
    });
    const apaga = $('[data-apaga]', form);
    if (apaga) apaga.addEventListener('click', async () => {
      if (!confirm(textoApagar || 'Apagar este item? Isso não pode ser desfeito.')) return;
      apaga.disabled = true;
      const ok = await aoApagar();
      apaga.disabled = false;
      if (ok) d.close();
    });
    return d;
  }

  const pilulaExemplo = (linha) => (linha && linha.exemplo ? ' <span class="pilula exemplo">exemplo</span>' : '');
  const semTabela = (tabela, texto) => `<p class="vazio">${esc(texto || `Esta parte depende da tabela "${tabela}", que não foi encontrada no banco. Veja o aviso no topo.`)}</p>`;

  /* CSV que abre certinho no Excel: com acento (BOM) e separado por ponto e vírgula */
  function baixaCSV(nomeArquivo, cabecalho, linhas) {
    const celula = (v) => { const t = String(v == null ? '' : v); return /[";\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
    const texto = [cabecalho, ...linhas].map((l) => l.map(celula).join(';')).join('\r\n');
    const blob = new Blob(['﻿' + texto], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${nomeArquivo}-${hojeISO()}.csv`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* =========================================================
     ABA 1: PORTFÓLIO
     ========================================================= */
  const NICHOS = [['pet', 'Pet'], ['tech', 'Tech e serviços'], ['beleza', 'Beleza e autocuidado'], ['moda', 'Moda e acessórios'], ['fitness', 'Fitness e bem-estar'], ['casa', 'Casa e decoração']];
  const nichoNome = (id) => (NICHOS.find(([v]) => v === id) || [null, id || ''])[1];
  const FORMATOS = ['Vídeo UGC', 'Corte para anúncio', 'Unboxing', 'Publi no perfil', 'UGC Canvas', 'Outro'];
  const codigoYoutube = (link) => { const m = String(link || '').match(/(?:shorts\/|watch\?v=|youtu\.be\/|embed\/)([\w-]{11})/); return m ? m[1] : ''; };
  const ordemVideos = (a, b) => num(a.ordem) - num(b.ordem) || String(a.criado_em || '').localeCompare(String(b.criado_em || ''));

  function desenhaPortfolio() {
    const el = $('#aba-portfolio');
    const visitas = (dados.visitas || []).filter((v) => !eArtistico(v));
    const videos = (dados.videos || []).slice().sort(ordemVideos);
    const noAr = videos.filter((v) => v.visivel !== false && !v.exemplo && codigoYoutube(v.link));
    /* vídeos que o site mostra hoje pela lista do index.html e que ainda não estão no banco */
    const listaSite = (dados.site && dados.site.TRABALHOS) || [];
    const linksNoBanco = new Set(videos.map((v) => codigoYoutube(v.link)).filter(Boolean));
    const doSite = listaSite.filter((t) => t && t.video && !linksNoBanco.has(t.video));
    const podeImportar = dados.videos !== null && !videos.some((v) => !v.exemplo) && doSite.length > 0;
    /* o site mostra exatamente os vídeos visíveis daqui (a lista do index.html é só reserva se o banco cair) */
    const noSite = dados.videos === null ? listaSite : noAr;

    /* visitas por dia: últimos 14 dias */
    const dias = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); dias.push({ iso: isoLocal(d), dia: d.getDate(), n: 0 }); }
    const porDia = new Map(dias.map((d) => [d.iso, d]));
    const origens = new Map();
    visitas.forEach((v) => {
      const dia = porDia.get(isoLocal(new Date(v.data)));
      if (dia) dia.n += 1;
      const o = (v.origem || 'Direto').trim() || 'Direto';
      origens.set(o, (origens.get(o) || 0) + 1);
    });
    const total14 = dias.reduce((s, d) => s + d.n, 0);
    const hoje = dias[dias.length - 1].n;
    const rankOrigens = [...origens.entries()].sort((a, b) => b[1] - a[1]);

    const porNicho = new Map();
    noSite.forEach((v) => porNicho.set(v.nicho, (porNicho.get(v.nicho) || 0) + 1));
    const nichoForte = [...porNicho.entries()].sort((a, b) => b[1] - a[1])[0];
    const empateNicho = nichoForte && [...porNicho.values()].filter((n) => n === nichoForte[1]).length > 1;

    const semVisitas = dados.visitas === null ? 'Sem dados' : null;
    el.innerHTML = `
      <dl class="numeros" style="--colunas:5">
        <div><dt>Visitas em 14 dias</dt><dd>${semVisitas || total14}</dd></div>
        <div><dt>Visitas hoje</dt><dd>${semVisitas || hoje}</dd></div>
        <div><dt>Vídeos no site</dt><dd>${noSite.length || (dados.videos === null ? 'Sem dados' : 0)}</dd></div>
        <div><dt>Nicho mais forte</dt><dd title="O nicho com mais vídeos no site">${nichoForte ? empateNicho ? `Empate<small>${plural(nichoForte[1], 'vídeo', 'vídeos')} em cada</small>` : `${esc(nichoNome(nichoForte[0]))}<small>${plural(nichoForte[1], 'vídeo', 'vídeos')}</small>` : 'Sem dados'}</dd></div>
        <div><dt>De onde mais vêm</dt><dd>${rankOrigens.length ? `${esc(rankOrigens[0][0])}<small>${plural(rankOrigens[0][1], 'visita', 'visitas')}</small>` : 'Sem dados'}</dd></div>
      </dl>
      <div class="duas-colunas">
        <div class="cartao">
          <div class="cartao-titulo"><h2>Visitas nos últimos 14 dias</h2></div>
          ${dados.visitas === null ? semTabela('visitas') : total14 === 0
            ? '<p class="vazio">Quando as pessoas começarem a visitar o seu portfólio, cada dia dos últimos 14 vira uma barrinha aqui, mostrando quantas visitas chegaram.</p>'
            : graficoVisitas(dias)}
        </div>
        <div class="cartao">
          <div class="cartao-titulo"><h2>Por onde chegaram</h2></div>
          ${dados.visitas === null ? semTabela('visitas') : rankOrigens.length
            ? `<ul class="origens">${rankOrigens.slice(0, 8).map(([nome, n]) => {
                const pct = Math.round((n / total14) * 100) || 0;
                return `<li><span>${esc(nome)}</span><b>${n} <small>(${pct}%)</small></b><span class="trilho"><span style="width:${pct}%"></span></span></li>`;
              }).join('')}</ul>`
            : '<p class="vazio">Aqui vai aparecer de onde as pessoas vieram: Instagram, link da bio, Google ou direto pelo endereço.</p>'}
        </div>
      </div>
      ${cartaoMaisVistos()}
      <div class="cartao">
        <div class="cartao-titulo">
          <h2>Meus vídeos</h2>
          <button type="button" class="botao principal" data-novo-video>${ic('mais')} Adicionar vídeo</button>
        </div>
        <p class="nota" style="margin-bottom:10px">${noAr.length
          ? 'O site mostra estes vídeos, nesta ordem, e o que você mudar aqui aparece no site na hora, sem precisar publicar. Arraste pela alcinha para mudar a ordem, e use o olhinho para mostrar ou esconder.'
          : 'Nenhum vídeo visível agora: o site mostra o aviso "Vídeos novos chegando em breve". Mostre ou adicione um vídeo e ele aparece no site na hora. O site só mostra vídeos do YouTube.'}</p>
        ${podeImportar ? `<div class="importa">
            <p>O seu site hoje mostra <b>${plural(doSite.length, 'vídeo', 'vídeos')}</b> que ainda não estão aqui no painel. Traga todos de uma vez, na mesma ordem e nos mesmos nichos, para poder esconder, reordenar e editar por aqui. O site continua igual.</p>
            <button type="button" class="botao principal" data-importa>${ic('baixar')} Trazer os ${doSite.length} vídeos do site</button>
          </div>` : ''}
        ${dados.videos === null ? semTabela('videos') : videos.length ? tabelaVideos(videos) : '<p class="vazio">Nenhum vídeo ainda. Clique em "Adicionar vídeo".</p>'}
      </div>
      ${cartaoCanvas()}`;

    $('[data-novo-video]', el).addEventListener('click', () => editaVideo());
    const importa = $('[data-importa]', el);
    if (importa) importa.addEventListener('click', () => importaVideosDoSite(importa));
    ligaGrafico(el);
    ligaTabelaVideos(el);
    el.querySelectorAll('[data-periodo-vistos]').forEach((b) => b.addEventListener('click', () => {
      periodoVistos = Number(b.dataset.periodoVistos);
      desenha();
    }));
  }

  /* VÍDEOS MAIS VISTOS: cada play no portfólio vira uma linha em "videos_vistos"
     (o index.html anota). Aqui vira um ranking, dos últimos 30 dias ou desde o começo. */
  let periodoVistos = 30;
  function cartaoMaisVistos() {
    const titulo = '<h2>Vídeos mais vistos no portfólio</h2>';
    if (dados.vistos === null) {
      return `<div class="cartao"><div class="cartao-titulo">${titulo}</div>${semTabela('videos_vistos', 'Esta parte precisa da tabela "videos_vistos". Rode o arquivo videos_vistos.sql no Supabase (SQL Editor) e recarregue esta página.')}</div>`;
    }
    const desde = new Date(); desde.setHours(0, 0, 0, 0); desde.setDate(desde.getDate() - (periodoVistos - 1));
    const linhas = periodoVistos ? dados.vistos.filter((v) => new Date(v.data) >= desde) : dados.vistos;
    const porVideo = new Map();
    linhas.forEach((v) => {
      const r = porVideo.get(v.video) || { nome: v.nome, secao: v.secao, n: 0 };
      r.n += 1;
      if (v.nome) r.nome = v.nome; /* fica o nome mais recente */
      porVideo.set(v.video, r);
    });
    const rank = [...porVideo.values()].sort((a, b) => b.n - a.n).slice(0, 10);
    const maior = rank.length ? rank[0].n : 0;
    const botoes = [[30, '30 dias'], [0, 'Desde o começo']].map(([p, t]) =>
      `<button type="button" class="botao${periodoVistos === p ? ' principal' : ''}" data-periodo-vistos="${p}" aria-pressed="${periodoVistos === p}">${t}</button>`).join('');
    return `<div class="cartao">
      <div class="cartao-titulo">${titulo}<div class="acoes">${botoes}</div></div>
      ${rank.length ? `<p class="nota" style="margin-bottom:10px">O mais visto${periodoVistos ? ' nos últimos 30 dias' : ''}: <b>${esc(rank[0].nome || 'Vídeo sem nome')}</b>, com ${plural(rank[0].n, 'play', 'plays')}. Conta quem dá play ou assiste 3 segundos da prévia, uma vez por visita. As suas visitas não contam.</p>
        <ul class="origens">${rank.map((r) => {
          const pct = Math.round((r.n / maior) * 100) || 0;
          return `<li><span>${esc(r.nome || 'Vídeo sem nome')}${r.secao ? ` <small>· ${esc(r.secao)}</small>` : ''}</span><b>${r.n}</b><span class="trilho"><span style="width:${pct}%"></span></span></li>`;
        }).join('')}</ul>`
        : `<p class="vazio">Quando alguém der play num vídeo do seu portfólio, ele aparece aqui, do mais visto para o menos visto.</p>`}
    </div>`;
  }

  async function importaVideosDoSite(botao) {
    const lista = ((dados.site && dados.site.TRABALHOS) || []).filter((t) => t && t.video);
    if (!lista.length) return;
    botao.disabled = true;
    botao.textContent = 'Trazendo os vídeos...';
    const linhas = lista.map((t, i) => ({
      titulo: t.nome || 'Vídeo', link: 'https://youtube.com/shorts/' + t.video,
      nicho: t.nicho || null, destaque: t.destaque || null, ordem: i + 1, visivel: true
    }));
    if (await grava('videos', 'inserir', linhas)) recado(`Pronto! ${plural(linhas.length, 'vídeo trazido', 'vídeos trazidos')} do site.`);
    recarrega('videos');
  }

  /* views escritas do jeito do site: 1,9 mi e 78,8 mil */
  const views = (n) => {
    n = num(n);
    const curto = (v) => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
    if (n >= 1e6) return `${curto(n / 1e6)} mi`;
    if (n >= 1e3) return `${curto(n / 1e3)} mil`;
    return String(n);
  };

  /* VIEWS DO UGC CANVAS: os mesmos números que aparecem no site */
  function cartaoCanvas() {
    const site = dados.site;
    if (!site) return `<div class="cartao"><div class="cartao-titulo"><h2>Views do UGC Canvas</h2></div>
      <p class="vazio">Não consegui ler os números do site agora. Recarregue a página para tentar de novo.</p></div>`;
    const destaques = (site.VIDEOS_CANVAS || []).filter((v) => num(v.views) > 0).slice().sort((a, b) => num(b.views) - num(a.views));
    const perfis = site.PERFIS_CANVAS || [];
    const total = destaques.reduce((s, v) => s + num(v.views), 0);
    const maior = destaques[0];
    const ativas = perfis.filter((p) => !p.encerrada).length;
    const encerradas = perfis.length - ativas;
    const porPerfil = new Map();
    destaques.forEach((v) => porPerfil.set(v.perfil, (porPerfil.get(v.perfil) || 0) + num(v.views)));
    const perfilForte = [...porPerfil.entries()].sort((a, b) => b[1] - a[1])[0];

    const linhaVideo = (v, i) => {
      const pct = maior ? Math.max(2, Math.round((num(v.views) / num(maior.views)) * 100)) : 0;
      const nome = `${i + 1}. ${esc(v.perfil || '')}${v.rede ? ` <small>${esc(v.rede)}</small>` : ''}`;
      return `<li><span>${v.link ? `<a href="${esc(v.link)}" target="_blank" rel="noopener">${nome}</a>` : nome}</span><b>${views(v.views)}</b><span class="trilho"><span style="width:${pct}%"></span></span></li>`;
    };
    const linhaPerfil = (p) => {
      const vids = p.videos || [];
      const soma = vids.reduce((s, v) => s + num(v.views), 0);
      return `<tr>
        <td><b style="font-weight:500">${esc(p.campanha || p.perfil)}</b><span class="sub">${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.perfil)}</a>` : esc(p.perfil)}${p.persona ? ` · ${esc(p.persona)}` : ''}</span></td>
        <td><span class="pilula ${p.encerrada ? 'canvas-encerrada' : 'canvas-ativa'}">${p.encerrada ? 'encerrada' : 'ativa'}</span></td>
        <td class="num">${vids.length || ''}</td>
        <td class="num">${soma ? views(soma) : ''}</td></tr>`;
    };
    const ordemPerfis = perfis.slice().sort((a, b) => Number(!!a.encerrada) - Number(!!b.encerrada));

    return `<div class="cartao">
      <div class="cartao-titulo"><h2>Views do UGC Canvas</h2></div>
      <p class="nota" style="margin-bottom:12px">Os mesmos números que aparecem no seu site. Eles não se atualizam sozinhos: quando tiver números novos, é só me mandar que eu troco no site e aqui muda junto.</p>
      <dl class="numeros canvas-numeros" style="--colunas:4">
        <div><dt>Views dos vídeos em destaque</dt><dd>${total ? views(total) : 'Sem dados'}<small>${plural(destaques.length, 'vídeo', 'vídeos')}</small></dd></div>
        <div><dt>Vídeo mais visto</dt><dd>${maior ? `${views(maior.views)}<small>${esc(maior.perfil || '')}${maior.rede ? ` · ${esc(maior.rede)}` : ''}</small>` : 'Sem dados'}</dd></div>
        <div><dt>Perfil mais forte</dt><dd>${perfilForte ? `${esc(perfilForte[0])}<small>${views(perfilForte[1])} views</small>` : 'Sem dados'}</dd></div>
        <div><dt>Perfis</dt><dd>${perfis.length}<small>${plural(ativas, 'ativo', 'ativos')} · ${plural(encerradas, 'encerrado', 'encerrados')}</small></dd></div>
      </dl>
      <div class="duas-colunas canvas" style="margin-bottom:0">
        <div>
          <h3 class="subtitulo">Vídeos em destaque, do mais visto</h3>
          ${destaques.length ? `<ul class="origens">${destaques.map(linhaVideo).join('')}</ul>` : '<p class="vazio">Nenhum vídeo em destaque no site.</p>'}
        </div>
        <div>
          <h3 class="subtitulo">Campanhas e perfis</h3>
          ${perfis.length ? `<div class="tabela-caixa"><table>
            <thead><tr><th>Campanha</th><th>Situação</th><th class="num">Vídeos</th><th class="num">Views</th></tr></thead>
            <tbody>${ordemPerfis.map(linhaPerfil).join('')}</tbody></table></div>` : '<p class="vazio">Nenhum perfil no site.</p>'}
        </div>
      </div>
    </div>`;
  }

  function graficoVisitas(dias) {
    const maximo = Math.max(1, ...dias.map((d) => d.n));
    const topo = Math.max(1, Math.ceil(maximo / 2) * 2); /* escala com número redondo */
    const hojeIdx = dias.length - 1;
    return `<div class="grafico" role="img" aria-label="Visitas por dia nos últimos 14 dias. Total: ${dias.reduce((s, d) => s + d.n, 0)}.">
      <div class="grafico-area">
        <div class="grafico-guia" style="top:0"><span>${topo}</span></div>
        <div class="grafico-guia" style="top:50%"><span>${topo / 2 % 1 ? '' : topo / 2}</span></div>
        ${dias.map((d, i) => `<div class="coluna${i === hojeIdx ? ' hoje' : ''}" tabindex="0" data-dica="${dataBR(d.iso).slice(0, 5)}${i === hojeIdx ? ' (hoje)' : ''}: ${plural(d.n, 'visita', 'visitas')}">
          <div class="barra" style="height:${(d.n / topo) * 100}%"></div></div>`).join('')}
      </div>
      <div class="grafico-rotulos" aria-hidden="true">${dias.map((d, i) => `<span class="${i === hojeIdx ? 'hoje' : ''}">${i === hojeIdx ? 'hoje' : d.dia}</span>`).join('')}</div>
      <table class="sr"><caption>Visitas por dia</caption><tbody>${dias.map((d) => `<tr><td>${dataBR(d.iso)}</td><td>${d.n}</td></tr>`).join('')}</tbody></table>
    </div>`;
  }

  function ligaGrafico(el) {
    const area = $('.grafico', el);
    if (!area) return;
    let dica = null;
    const mostra = (coluna) => {
      if (!dica) { dica = document.createElement('div'); dica.className = 'dica'; area.appendChild(dica); }
      dica.textContent = coluna.dataset.dica;
      const r = coluna.getBoundingClientRect(), base = area.getBoundingClientRect();
      const barra = $('.barra', coluna).getBoundingClientRect();
      dica.style.left = `${r.left - base.left + r.width / 2}px`;
      dica.style.top = `${barra.top - base.top}px`;
    };
    const esconde = () => { if (dica) { dica.remove(); dica = null; } };
    $$('.coluna', area).forEach((c) => {
      c.addEventListener('pointerenter', () => mostra(c));
      c.addEventListener('focus', () => mostra(c));
      c.addEventListener('pointerleave', esconde);
      c.addEventListener('blur', esconde);
    });
  }

  function tabelaVideos(videos) {
    return `<div class="tabela-caixa"><table>
      <thead><tr><th class="curto"><span class="sr">Ordem</span></th><th>Vídeo</th><th>Nicho</th><th>Formato</th><th>Destaque</th><th class="curto"><span class="sr">Ações</span></th></tr></thead>
      <tbody>${videos.map((v) => {
        const visivel = v.visivel !== false;
        const yt = codigoYoutube(v.link);
        return `<tr data-id="${esc(v.id)}" class="${visivel ? '' : 'escondido'}">
          <td class="curto"><button type="button" class="icone-botao alca" aria-label="Arrastar para mudar a ordem (ou use as setas do teclado)">${ic('alca')}</button></td>
          <td><b style="font-weight:500">${esc(v.titulo)}</b>${pilulaExemplo(v)}<span class="sub">${esc(v.marca || '')}${v.marca && !yt ? ' · ' : ''}${yt ? '' : 'não é link do YouTube, não aparece no site'}</span></td>
          <td>${esc(nichoNome(v.nicho))}</td>
          <td>${esc(v.formato || '')}</td>
          <td>${esc(v.destaque || '')}</td>
          <td class="curto"><div class="acoes">
            ${v.link ? `<a class="icone-botao" href="${esc(v.link)}" target="_blank" rel="noopener" aria-label="Abrir o vídeo">${ic('externo')}</a>` : ''}
            <button type="button" class="icone-botao olho${visivel ? '' : ' desligado'}" data-olho aria-pressed="${visivel}" aria-label="${visivel ? 'Visível no site. Clique para esconder' : 'Escondido do site. Clique para mostrar'}" title="${visivel ? 'Visível no site' : 'Escondido do site'}">${ic(visivel ? 'olho' : 'olhoFechado')}</button>
            <button type="button" class="icone-botao" data-edita aria-label="Editar">${ic('editar')}</button>
            <button type="button" class="icone-botao" data-apaga aria-label="Apagar">${ic('apagar')}</button>
          </div></td></tr>`;
      }).join('')}</tbody></table></div>`;
  }

  function ligaTabelaVideos(el) {
    const tbody = $('tbody', $('.tabela-caixa', el) || document.createElement('div'));
    if (!tbody) return;
    const achaVideo = (tr) => (dados.videos || []).find((v) => String(v.id) === tr.dataset.id);

    tbody.addEventListener('click', async (e) => {
      const tr = e.target.closest('tr[data-id]');
      if (!tr) return;
      const v = achaVideo(tr);
      if (!v) return;
      if (e.target.closest('[data-olho]')) {
        if (await grava('videos', 'alterar', { visivel: v.visivel === false }, v.id)) {
          recado(v.visivel === false ? 'Vídeo visível no site.' : 'Vídeo escondido do site.');
          recarrega('videos');
        }
      } else if (e.target.closest('[data-edita]')) {
        editaVideo(v);
      } else if (e.target.closest('[data-apaga]')) {
        if (confirm(`Apagar o vídeo "${v.titulo}"? Isso não pode ser desfeito.`) && await grava('videos', 'apagar', null, v.id)) {
          recado('Vídeo apagado.'); recarrega('videos');
        }
      }
    });

    /* arrastar pela alcinha (funciona com mouse e com o dedo) */
    $$('.alca', tbody).forEach((alca) => {
      alca.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const linha = alca.closest('tr');
        linha.classList.add('arrastando');
        alca.setPointerCapture(e.pointerId);
        const mover = (ev) => {
          const alvo = document.elementFromPoint(ev.clientX, ev.clientY);
          const tr = alvo && alvo.closest('tr[data-id]');
          if (!tr || tr === linha || tr.parentNode !== tbody) return;
          const r = tr.getBoundingClientRect();
          tbody.insertBefore(linha, ev.clientY > r.top + r.height / 2 ? tr.nextSibling : tr);
        };
        const soltar = () => {
          alca.removeEventListener('pointermove', mover);
          alca.removeEventListener('pointerup', soltar);
          alca.removeEventListener('pointercancel', soltar);
          linha.classList.remove('arrastando');
          salvaOrdem(tbody);
        };
        alca.addEventListener('pointermove', mover);
        alca.addEventListener('pointerup', soltar);
        alca.addEventListener('pointercancel', soltar);
      });
      /* pelo teclado: setas para cima e para baixo */
      alca.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        e.preventDefault();
        const linha = alca.closest('tr');
        const vizinho = e.key === 'ArrowUp' ? linha.previousElementSibling : linha.nextElementSibling;
        if (!vizinho) return;
        tbody.insertBefore(linha, e.key === 'ArrowUp' ? vizinho : vizinho.nextSibling);
        alca.focus();
        salvaOrdem(tbody);
      });
    });
  }

  let ordemTempo;
  function salvaOrdem(tbody) {
    clearTimeout(ordemTempo);
    ordemTempo = setTimeout(async () => {
      const ids = $$('tr[data-id]', tbody).map((tr) => tr.dataset.id);
      const mudancas = ids.map((id, i) => ({ id, ordem: i + 1 }))
        .filter(({ id, ordem }) => { const v = dados.videos.find((x) => String(x.id) === id); return v && num(v.ordem) !== ordem; });
      if (!mudancas.length) return;
      const resultados = await Promise.all(mudancas.map(({ id, ordem }) => grava('videos', 'alterar', { ordem }, id)));
      if (resultados.every(Boolean)) recado('Ordem salva. O site já mostra assim.');
      recarrega('videos');
    }, 350);
  }

  function editaVideo(v) {
    const novo = !v;
    const maiorOrdem = Math.max(0, ...(dados.videos || []).map((x) => num(x.ordem)));
    formulario({
      titulo: novo ? 'Adicionar vídeo' : 'Editar vídeo',
      valores: v || { visivel: true, ordem: maiorOrdem + 1 },
      campos: [
        { nome: 'titulo', rotulo: 'Título', obrigatorio: true, dica: 'É o nome que aparece embaixo do vídeo no site.' },
        { nome: 'link', rotulo: 'Link do vídeo', tipo: 'url', obrigatorio: true, placeholder: 'https://youtube.com/shorts/...', dica: 'O site mostra vídeos do YouTube (Shorts ou normais).' },
        { nome: 'nicho', rotulo: 'Nicho', tipo: 'select', opcoes: NICHOS, meia: true },
        { nome: 'formato', rotulo: 'Formato', tipo: 'select', opcoes: [['', 'Escolha...'], ...FORMATOS.map((f) => [f, f])], meia: true },
        { nome: 'marca', rotulo: 'Marca', meia: true, sugestoes: (dados.marcas || []).filter((m) => !m.exemplo).map((m) => m.nome) },
        { nome: 'destaque', rotulo: 'Destaque', meia: true, placeholder: 'Ex: 2,4M views' },
        { nome: 'visivel', rotulo: 'Mostrar no site', tipo: 'caixa' }
      ],
      aoSalvar: async (f) => {
        if (f.link && !/^https?:\/\//i.test(f.link)) f.link = 'https://' + f.link;
        const ok = novo ? await grava('videos', 'inserir', { ...f, ordem: maiorOrdem + 1 }) : await grava('videos', 'alterar', f, v.id);
        if (ok) { recado(novo ? 'Vídeo adicionado.' : 'Vídeo salvo.'); recarrega('videos'); }
        return ok;
      },
      aoApagar: novo ? null : async () => { const ok = await grava('videos', 'apagar', null, v.id); if (ok) { recado('Vídeo apagado.'); recarrega('videos'); } return ok; }
    });
  }

  /* =========================================================
     ABA 2: MARCAS
     ========================================================= */
  const SITUACOES = [['lead', 'Lead'], ['conversando', 'Conversando'], ['cliente', 'Cliente'], ['parada', 'Parada']];
  const situacaoNome = (s) => (SITUACOES.find(([v]) => v === s) || [null, s || 'Lead'])[1];
  const filtroMarcas = { busca: '', situacao: '' };
  const arroba = (ig) => String(ig || '').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[/?].*$/, '').replace(/^@/, '');
  const whatsapp = (tel) => { let d = String(tel || '').replace(/\D/g, ''); if (!d) return ''; if (d.length <= 11) d = '55' + d; return 'https://wa.me/' + d; };

  function desenhaMarcas() {
    const el = $('#aba-marcas');
    const todas = dados.marcas || [];
    const contaSit = (s) => todas.filter((m) => !m.exemplo && (m.situacao || 'lead') === s).length;
    el.innerHTML = `
      <div class="ferramentas">
        <label class="busca"><span class="sr">Buscar</span>${ic('busca')}<input type="search" placeholder="Buscar por nome, @ ou e-mail" value="${esc(filtroMarcas.busca)}" data-busca></label>
        <select class="campo" data-situacao aria-label="Filtrar por situação">
          <option value="">Todas as situações</option>
          ${SITUACOES.map(([v, t]) => `<option value="${v}"${filtroMarcas.situacao === v ? ' selected' : ''}>${t} (${contaSit(v)})</option>`).join('')}
        </select>
        <span class="espaco"></span>
        <button type="button" class="botao" data-csv>${ic('baixar')} Baixar CSV</button>
        <button type="button" class="botao principal" data-nova>${ic('mais')} Adicionar marca</button>
      </div>
      <div data-lista></div>`;

    const lista = $('[data-lista]', el);
    const pinta = () => {
      if (dados.marcas === null) { lista.innerHTML = semTabela('marcas'); return; }
      const busca = semAcento(filtroMarcas.busca);
      const filtradas = todas
        .filter((m) => !filtroMarcas.situacao || (m.situacao || 'lead') === filtroMarcas.situacao)
        .filter((m) => !busca || [m.nome, m.instagram, m.email].some((c) => semAcento(c).includes(busca)))
        .sort((a, b) => String(b.ultimo_contato || b.criado_em || '').localeCompare(String(a.ultimo_contato || a.criado_em || '')));
      if (!todas.length) { lista.innerHTML = '<p class="vazio">Nenhuma marca ainda. Clique em "Adicionar marca", ou espere o primeiro recado do formulário do site.</p>'; return; }
      if (!filtradas.length) { lista.innerHTML = '<p class="vazio">Nenhuma marca encontrada com essa busca.</p>'; return; }
      lista.innerHTML = `<p class="contagem" style="margin:0 0 6px">${plural(filtradas.length, 'marca', 'marcas')}</p>
      <div class="tabela-caixa"><table>
        <thead><tr><th>Marca</th><th>Instagram</th><th>E-mail</th><th>Telefone</th><th>Situação</th><th>Observação</th><th>Último contato</th></tr></thead>
        <tbody>${filtradas.map((m) => {
          const ig = arroba(m.instagram);
          const wa = whatsapp(m.telefone);
          const sit = m.situacao || 'lead';
          return `<tr class="clicavel" data-id="${esc(m.id)}">
            <td><b style="font-weight:500">${esc(m.nome)}</b>${pilulaExemplo(m)}${m.origem === 'site' ? ' <span class="pilula site">veio do site</span>' : ''}</td>
            <td>${ig ? `<a class="link-discreto" href="https://instagram.com/${encodeURIComponent(ig)}" target="_blank" rel="noopener">@${esc(ig)}</a>` : ''}</td>
            <td>${m.email ? `<a class="link-discreto" href="mailto:${esc(m.email)}">${esc(m.email)}</a>` : ''}</td>
            <td style="white-space:nowrap">${esc(m.telefone || '')}${wa ? ` <a class="icone-botao" href="${wa}" target="_blank" rel="noopener" aria-label="Abrir WhatsApp de ${esc(m.nome)}" title="Abrir WhatsApp">${ic('conversa')}</a>` : ''}</td>
            <td><span class="pilula sit-${esc(sit)}">${esc(situacaoNome(sit))}</span></td>
            <td><div class="trunca" title="${esc(m.obs || '')}">${esc(m.obs || '')}</div></td>
            <td style="white-space:nowrap">${dataBR(m.ultimo_contato)}</td>
          </tr>`;
        }).join('')}</tbody></table></div>`;
    };
    pinta();

    $('[data-busca]', el).addEventListener('input', (e) => { filtroMarcas.busca = e.target.value; pinta(); });
    $('[data-situacao]', el).addEventListener('change', (e) => { filtroMarcas.situacao = e.target.value; pinta(); });
    $('[data-nova]', el).addEventListener('click', () => editaMarca());
    $('[data-csv]', el).addEventListener('click', () => {
      const linhas = todas.filter((m) => !m.exemplo).map((m) => [m.nome, m.instagram, m.email, m.telefone, situacaoNome(m.situacao || 'lead'), m.obs, dataBR(m.ultimo_contato), m.origem === 'site' ? 'Site' : 'Painel']);
      baixaCSV('marcas', ['Marca', 'Instagram', 'E-mail', 'Telefone', 'Situação', 'Observação', 'Último contato', 'Origem'], linhas);
    });
    lista.addEventListener('click', (e) => {
      if (e.target.closest('a,button')) return;
      const tr = e.target.closest('tr[data-id]');
      const m = tr && todas.find((x) => String(x.id) === tr.dataset.id);
      if (m) editaMarca(m);
    });
  }

  function editaMarca(m) {
    const novo = !m;
    formulario({
      titulo: novo ? 'Adicionar marca' : 'Editar marca',
      valores: m || { situacao: 'lead', ultimo_contato: hojeISO() },
      campos: [
        { nome: 'nome', rotulo: 'Marca', obrigatorio: true },
        { nome: 'instagram', rotulo: 'Instagram', meia: true, placeholder: '@marca' },
        { nome: 'email', rotulo: 'E-mail', tipo: 'email', meia: true },
        { nome: 'telefone', rotulo: 'Telefone', tipo: 'tel', meia: true, placeholder: '(61) 90000-0000' },
        { nome: 'situacao', rotulo: 'Situação', tipo: 'select', opcoes: SITUACOES, meia: true },
        { nome: 'ultimo_contato', rotulo: 'Último contato', tipo: 'date', meia: true },
        { nome: 'obs', rotulo: 'Observação', tipo: 'textarea' }
      ],
      aoSalvar: async (f) => {
        const ok = novo ? await grava('marcas', 'inserir', f) : await grava('marcas', 'alterar', f, m.id);
        if (ok) { recado(novo ? 'Marca adicionada.' : 'Marca salva.'); recarrega('marcas'); }
        return ok;
      },
      aoApagar: novo ? null : async () => { const ok = await grava('marcas', 'apagar', null, m.id); if (ok) { recado('Marca apagada.'); recarrega('marcas'); } return ok; },
      textoApagar: m ? `Apagar a marca "${m.nome}"? Isso não pode ser desfeito.` : ''
    });
  }

  /* =========================================================
     ABA 3: CALENDÁRIO
     ========================================================= */
  const TIPOS_CAL = [['gravar', 'Gravar'], ['editar', 'Editar'], ['postar', 'Postar']];
  const tipoCalNome = (t) => (t === 'prazo' ? 'Prazo de campanha' : (TIPOS_CAL.find(([v]) => v === t) || [null, t])[1]);
  const cal = { mes: (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); })(), tipo: 'todos' };
  const ORDEM_TIPO = { gravar: 0, editar: 1, postar: 2, prazo: 3 };

  /* tudo que aparece no calendário: os itens dele + os prazos das campanhas */
  function itensCalendario() {
    const itens = (dados.calendario || []).filter((c) => c.data).map((c) => ({
      chave: 'c' + c.id, origem: 'calendario', linha: c, data: String(c.data).slice(0, 10),
      tipo: c.tipo || 'gravar', titulo: c.titulo, marca: c.marca, feito: c.status === 'feito', exemplo: c.exemplo
    }));
    (dados.campanhas || []).filter((c) => c.prazo).forEach((c) => itens.push({
      chave: 'p' + c.id, origem: 'campanha', linha: c, data: String(c.prazo).slice(0, 10),
      tipo: 'prazo', titulo: 'Prazo: ' + (c.campanha || ''), marca: c.cliente, feito: c.status === 'Entregue', exemplo: c.exemplo, ativa: c.ativa !== false
    }));
    return itens;
  }
  const textoItem = (i) => `${i.titulo || ''}${i.marca ? ' · ' + i.marca : ''}${i.exemplo ? ' (exemplo)' : ''}`;

  function desenhaCalendario() {
    const el = $('#aba-calendario');
    const hoje = hojeISO();
    const todos = itensCalendario();
    const visiveis = todos.filter((i) => cal.tipo === 'todos' || i.tipo === cal.tipo);
    const porDia = new Map();
    visiveis.forEach((i) => { if (!porDia.has(i.data)) porDia.set(i.data, []); porDia.get(i.data).push(i); });
    porDia.forEach((l) => l.sort((a, b) => a.feito - b.feito || ORDEM_TIPO[a.tipo] - ORDEM_TIPO[b.tipo]));

    const ano = cal.mes.getFullYear(), mes = cal.mes.getMonth();
    const deslocamento = (new Date(ano, mes, 1).getDay() + 6) % 7; /* segunda = 0 */
    const diasNoMes = new Date(ano, mes + 1, 0).getDate();
    const semanas = Math.ceil((deslocamento + diasNoMes) / 7);
    const celulas = [];
    for (let i = 0; i < semanas * 7; i++) {
      const d = new Date(ano, mes, 1 - deslocamento + i);
      const iso = isoLocal(d);
      const lista = porDia.get(iso) || [];
      const fora = d.getMonth() !== mes;
      celulas.push(`<div class="dia${fora ? ' fora' : ''}${iso === hoje ? ' hoje' : ''}" data-data="${iso}">
        <div class="dia-topo"><span class="dia-num">${d.getDate()}</span>
          <button type="button" class="dia-mais" data-adiciona aria-label="Adicionar em ${d.getDate()} de ${MESES[d.getMonth()]}">${ic('mais')}</button></div>
        <ul class="itens">${lista.slice(0, 3).map((i) => `<li><button type="button" class="item t-${i.tipo}${i.feito ? ' feito' : ''}" data-item="${esc(i.chave)}" title="${esc(tipoCalNome(i.tipo) + ': ' + textoItem(i))}">${esc(textoItem(i))}</button></li>`).join('')}</ul>
        ${lista.length > 3 ? `<button type="button" class="ver-mais" data-ver-dia>+${lista.length - 3} mais</button>` : ''}
      </div>`);
    }

    /* ficou pra trás: passou do dia e não foi feito */
    const atrasados = todos.filter((i) => i.data < hoje && !i.feito && (i.origem === 'calendario' || i.ativa))
      .sort((a, b) => a.data.localeCompare(b.data));

    const semCal = dados.calendario === null;
    el.innerHTML = `
      <div class="ferramentas">
        <div class="mes-nav">
          <button type="button" class="icone-botao" data-mes="-1" aria-label="Mês anterior">${ic('esquerda')}</button>
          <span class="mes-nome">${MESES[mes].charAt(0).toUpperCase() + MESES[mes].slice(1)} de ${ano}</span>
          <button type="button" class="icone-botao" data-mes="1" aria-label="Próximo mês">${ic('direita')}</button>
        </div>
        <button type="button" class="botao" data-este-mes>Este mês</button>
        <span class="espaco"></span>
        <div class="segmentos" role="group" aria-label="Filtrar por tipo">
          ${[['todos', 'Todos'], ...TIPOS_CAL, ['prazo', 'Prazos']].map(([v, t]) => `<button type="button" data-tipo="${v}" aria-pressed="${cal.tipo === v}">${t}</button>`).join('')}
        </div>
        <button type="button" class="botao principal" data-novo-item>${ic('mais')} Adicionar</button>
      </div>
      <p class="legenda">${['gravar', 'editar', 'postar', 'prazo'].map((t) => `<span><i style="background:var(--${t})"></i>${tipoCalNome(t)}</span>`).join('')}</p>
      ${semCal ? '<div style="margin-bottom:12px">' + semTabela('calendario', 'A tabela "calendario" não foi encontrada no banco. Os prazos das campanhas aparecem mesmo assim.') + '</div>' : ''}
      <div class="grade-mes">${['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((s) => `<div class="semana">${s}</div>`).join('')}${celulas.join('')}</div>
      <div class="cartao" style="margin-top:16px">
        <div class="cartao-titulo"><h2>Ficou pra trás</h2>${atrasados.length ? `<span class="contagem">${plural(atrasados.length, 'item', 'itens')}</span>` : ''}</div>
        ${atrasados.length ? `<ul class="atrasados">${atrasados.map((i) => {
          const dias = diasEntre(i.data, hoje);
          return `<li><span class="pilula t-${i.tipo} sem-ponto" style="background:color-mix(in srgb,var(--cor) 14%,#fff);color:var(--cor)">${esc(tipoCalNome(i.tipo))}</span>
            <span class="o-que">${esc(textoItem(i))}<span class="sub">era para ${dataBR(i.data)}</span></span>
            <span class="ha-dias">há ${plural(dias, 'dia', 'dias')}</span>
            ${i.origem === 'calendario' ? `<button type="button" class="botao" data-feito="${esc(i.chave)}">Marcar como feito</button>` : `<button type="button" class="botao" data-item="${esc(i.chave)}">Abrir campanha</button>`}</li>`;
        }).join('')}</ul>` : '<p class="vazio">Nada atrasado. Tudo em dia.</p>'}
      </div>`;

    const acha = (chave) => todos.find((i) => i.chave === chave);
    el.onclick = (e) => {
      const alvo = e.target;
      if (alvo.closest('[data-mes]')) { cal.mes = new Date(ano, mes + Number(alvo.closest('[data-mes]').dataset.mes), 1); desenhaCalendario(); return; }
      if (alvo.closest('[data-este-mes]')) { const d = new Date(); cal.mes = new Date(d.getFullYear(), d.getMonth(), 1); desenhaCalendario(); return; }
      if (alvo.closest('[data-tipo]')) { cal.tipo = alvo.closest('[data-tipo]').dataset.tipo; desenhaCalendario(); return; }
      if (alvo.closest('[data-novo-item]')) { editaItemCal(null, hoje); return; }
      if (alvo.closest('[data-feito]')) { marcaFeito(acha(alvo.closest('[data-feito]').dataset.feito)); return; }
      const item = alvo.closest('[data-item]');
      if (item) { abreItem(acha(item.dataset.item)); return; }
      const dia = alvo.closest('.dia');
      if (!dia) return;
      if (alvo.closest('[data-ver-dia]') || window.matchMedia('(max-width:700px)').matches) { abreDia(dia.dataset.data); return; }
      editaItemCal(null, dia.dataset.data);
    };
  }

  function abreItem(i) {
    if (!i) return;
    if (i.origem === 'campanha') editaCampanha(i.linha);
    else editaItemCal(i.linha);
  }

  async function marcaFeito(i, feito = true) {
    if (!i || i.origem !== 'calendario') return;
    if (await grava('calendario', 'alterar', { status: feito ? 'feito' : 'a fazer' }, i.linha.id)) {
      recado(feito ? 'Marcado como feito.' : 'Voltou para a fazer.');
      await recarrega('calendario');
      return true;
    }
    return false;
  }

  function abreDia(iso) {
    const lista = itensCalendario().filter((i) => i.data === iso && (cal.tipo === 'todos' || i.tipo === cal.tipo))
      .sort((a, b) => a.feito - b.feito || ORDEM_TIPO[a.tipo] - ORDEM_TIPO[b.tipo]);
    const d = paraData(iso);
    const corpo = `<div class="janela-corpo">
      ${lista.length ? `<ul class="dia-lista">${lista.map((i) => `<li>
        ${i.origem === 'calendario' ? `<input type="checkbox" data-marca="${esc(i.chave)}"${i.feito ? ' checked' : ''} aria-label="Feito">` : '<span style="width:13px"></span>'}
        <button type="button" class="item t-${i.tipo}${i.feito ? ' feito' : ''}" data-item="${esc(i.chave)}">${esc(tipoCalNome(i.tipo))}: ${esc(textoItem(i))}</button></li>`).join('')}</ul>`
        : '<p class="vazio" style="margin-bottom:12px">Nada marcado neste dia.</p>'}
      <button type="button" class="botao principal" data-novo>${ic('mais')} Adicionar neste dia</button></div>`;
    const j = janela({ titulo: `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`, corpo });
    const acha = (chave) => lista.find((i) => i.chave === chave);
    j.addEventListener('click', (e) => {
      if (e.target.closest('[data-novo]')) { j.close(); editaItemCal(null, iso); return; }
      const item = e.target.closest('[data-item]');
      if (item) { j.close(); abreItem(acha(item.dataset.item)); }
    });
    j.addEventListener('change', async (e) => {
      const caixa = e.target.closest('[data-marca]');
      if (!caixa) return;
      caixa.disabled = true;
      const ok = await marcaFeito(acha(caixa.dataset.marca), caixa.checked);
      caixa.disabled = false;
      if (!ok) caixa.checked = !caixa.checked;
      const botao = caixa.nextElementSibling;
      if (ok && botao) botao.classList.toggle('feito', caixa.checked);
    });
  }

  function editaItemCal(c, dataInicial) {
    const novo = !c;
    formulario({
      titulo: novo ? 'Adicionar no calendário' : 'Editar item do calendário',
      valores: c || { data: dataInicial || hojeISO(), tipo: 'gravar', status: 'a fazer' },
      campos: [
        { nome: 'titulo', rotulo: 'O que é', obrigatorio: true, placeholder: 'Ex: gravar vídeo do sérum' },
        { nome: 'marca', rotulo: 'Marca', meia: true, sugestoes: (dados.marcas || []).filter((m) => !m.exemplo).map((m) => m.nome) },
        { nome: 'data', rotulo: 'Data', tipo: 'date', obrigatorio: true, meia: true },
        { nome: 'tipo', rotulo: 'Tipo', tipo: 'select', opcoes: TIPOS_CAL, meia: true },
        { nome: 'status', rotulo: 'Status', tipo: 'select', opcoes: [['a fazer', 'A fazer'], ['feito', 'Feito']], meia: true }
      ],
      aoSalvar: async (f) => {
        const ok = novo ? await grava('calendario', 'inserir', f) : await grava('calendario', 'alterar', f, c.id);
        if (ok) { recado(novo ? 'Adicionado ao calendário.' : 'Salvo.'); recarrega('calendario'); }
        return ok;
      },
      aoApagar: novo ? null : async () => { const ok = await grava('calendario', 'apagar', null, c.id); if (ok) { recado('Apagado.'); recarrega('calendario'); } return ok; }
    });
  }

  /* =========================================================
     ABA 4: CAMPANHAS
     ========================================================= */
  const FUNIL = ['Briefing', 'Roteiro', 'Aprovação Roteiro', 'Gravação', 'Edição', 'Aprovado', 'Entregue'];
  const funilIdx = (s) => { const i = FUNIL.indexOf(s); return i < 0 ? FUNIL.length : i; };
  const camp = { filtro: 'todas', busca: '', coluna: 'prazo', sentido: 1 };
  const COLUNAS = [
    { id: 'favorita', rotulo: 'Estrela', curto: true, compara: (a, b) => (b.favorita ? 1 : 0) - (a.favorita ? 1 : 0) },
    { id: 'campanha', rotulo: 'Campanha', compara: (a, b) => String(a.campanha || '').localeCompare(String(b.campanha || ''), 'pt-BR') },
    { id: 'cliente', rotulo: 'Cliente', compara: (a, b) => String(a.cliente || '').localeCompare(String(b.cliente || ''), 'pt-BR') },
    { id: 'tipo', rotulo: 'Tipo', compara: (a, b) => String(a.tipo || '').localeCompare(String(b.tipo || ''), 'pt-BR') },
    { id: 'status', rotulo: 'Status', compara: (a, b) => funilIdx(a.status) - funilIdx(b.status) },
    { id: 'qtd', rotulo: 'Qtd', num: true, compara: (a, b) => num(a.qtd) - num(b.qtd) },
    { id: 'valor', rotulo: 'Valor', num: true, compara: (a, b) => num(a.valor) - num(b.valor) },
    { id: 'prazo', rotulo: 'Prazo', compara: (a, b) => String(a.prazo || '').localeCompare(String(b.prazo || '')), vaziosNoFim: (l) => !l.prazo },
    { id: 'pagamento', rotulo: 'Pagamento', compara: (a, b) => (a.pagamento === 'pago' ? 1 : 0) - (b.pagamento === 'pago' ? 1 : 0) }
  ];

  function avisoPrazo(c) {
    if (!c.prazo || c.status === 'Entregue') return '';
    const dias = diasEntre(hojeISO(), c.prazo);
    if (dias < 0) return `<span class="pilula alerta-atraso">atrasada ${plural(-dias, 'dia', 'dias')}</span>`;
    if (dias === 0) return '<span class="pilula alerta-perto">vence hoje</span>';
    if (dias <= 3) return `<span class="pilula alerta-perto">vence em ${plural(dias, 'dia', 'dias')}</span>`;
    return '';
  }

  function desenhaCampanhas() {
    const el = $('#aba-campanhas');
    const todas = dados.campanhas || [];
    const reais = todas.filter((c) => !c.exemplo); /* o exemplo não entra nas contas */
    const somaValor = reais.reduce((s, c) => s + num(c.valor), 0);
    const somaQtd = reais.reduce((s, c) => s + num(c.qtd), 0);
    const ticket = somaQtd > 0 ? somaValor / somaQtd : 0;
    const aReceber = reais.filter((c) => c.pagamento !== 'pago').reduce((s, c) => s + num(c.valor), 0);
    const recebido = reais.filter((c) => c.pagamento === 'pago').reduce((s, c) => s + num(c.valor), 0);
    const semDados = dados.campanhas === null;

    el.innerHTML = `
      <dl class="numeros canvas-numeros" style="--colunas:4">
        <div><dt>Campanhas</dt><dd>${semDados ? 'Sem dados' : reais.length}</dd></div>
        <div><dt>Ativas</dt><dd>${semDados ? 'Sem dados' : reais.filter((c) => c.ativa !== false).length}</dd></div>
        <div><dt>Valor total</dt><dd>${moeda(somaValor)}<small>ticket médio por vídeo: ${moeda(ticket)}</small></dd></div>
        <div><dt>A receber</dt><dd>${moeda(aReceber)}<small>já recebido: ${moeda(recebido)}</small></dd></div>
      </dl>
      <div class="ferramentas">
        <div class="segmentos" role="group" aria-label="Filtrar campanhas">
          ${[['todas', 'Todas'], ['ativas', 'Ativas'], ['finalizadas', 'Finalizadas']].map(([v, t]) => `<button type="button" data-filtro="${v}" aria-pressed="${camp.filtro === v}">${t}</button>`).join('')}
        </div>
        <label class="busca"><span class="sr">Buscar</span>${ic('busca')}<input type="search" placeholder="Buscar campanha ou cliente" value="${esc(camp.busca)}" data-busca></label>
        <span class="espaco"></span>
        <button type="button" class="botao" data-csv>${ic('baixar')} Baixar CSV</button>
        <button type="button" class="botao principal" data-nova>${ic('mais')} Adicionar campanha</button>
      </div>
      <div data-lista></div>`;

    const lista = $('[data-lista]', el);
    const filtradas = () => {
      const busca = semAcento(camp.busca);
      const coluna = COLUNAS.find((c) => c.id === camp.coluna) || COLUNAS[7];
      return todas
        .filter((c) => camp.filtro === 'todas' || (camp.filtro === 'ativas' ? c.ativa !== false : c.ativa === false))
        .filter((c) => !busca || semAcento(c.campanha).includes(busca) || semAcento(c.cliente).includes(busca))
        .sort((a, b) => {
          if (coluna.vaziosNoFim) { const va = coluna.vaziosNoFim(a), vb = coluna.vaziosNoFim(b); if (va !== vb) return va ? 1 : -1; }
          return coluna.compara(a, b) * camp.sentido || String(a.campanha || '').localeCompare(String(b.campanha || ''), 'pt-BR');
        });
    };
    const pinta = () => {
      if (semDados) { lista.innerHTML = semTabela('campanhas'); return; }
      if (!todas.length) { lista.innerHTML = '<p class="vazio">Nenhuma campanha ainda. Clique em "Adicionar campanha".</p>'; return; }
      const linhas = filtradas();
      lista.innerHTML = `<div class="tabela-caixa"><table>
        <thead><tr>${COLUNAS.map((c) => {
          const ativa = camp.coluna === c.id;
          const seta = ativa ? (camp.sentido === 1 ? '▲' : '▼') : '↕';
          return `<th class="${c.num ? 'num' : ''}"${ativa ? ` aria-sort="${camp.sentido === 1 ? 'ascending' : 'descending'}"` : ''}>
            <button type="button" class="ordena" data-ordena="${c.id}">${c.id === 'favorita' ? `<span class="sr">${c.rotulo}</span>${ic('estrela')}` : c.rotulo}<span class="seta" aria-hidden="true">${seta}</span></button></th>`;
        }).join('')}</tr></thead>
        <tbody>${linhas.length ? linhas.map((c) => {
          const st = funilIdx(c.status);
          return `<tr class="clicavel${c.favorita ? ' favorita' : ''}" data-id="${esc(c.id)}">
            <td class="curto"><button type="button" class="icone-botao estrela${c.favorita ? ' ligada' : ''}" data-estrela aria-pressed="${!!c.favorita}" aria-label="${c.favorita ? 'Tirar destaque' : 'Destacar campanha'}">${ic('estrela')}</button></td>
            <td><b style="font-weight:500">${esc(c.campanha)}</b>${pilulaExemplo(c)}${c.ativa === false ? '<span class="sub">finalizada</span>' : ''}</td>
            <td>${esc(c.cliente || '')}</td>
            <td><span class="pilula ${c.tipo === 'Publicidade' ? 'tipo-publicidade' : 'tipo-conteudo'}">${esc(c.tipo || 'Conteúdo')}</span></td>
            <td><span class="pilula st-${Math.min(st, 6)}">${esc(c.status || 'Briefing')}</span></td>
            <td class="num">${num(c.qtd)}</td>
            <td class="num">${moeda(c.valor)}</td>
            <td style="white-space:nowrap">${dataBR(c.prazo)} ${avisoPrazo(c)}</td>
            <td><span class="pilula ${c.pagamento === 'pago' ? 'pag-pago' : 'pag-pendente'}">${c.pagamento === 'pago' ? 'Pago' : 'Pendente'}</span></td>
          </tr>`;
        }).join('') : `<tr><td colspan="9"><p class="vazio">Nenhuma campanha ${camp.filtro === 'ativas' ? 'ativa' : camp.filtro === 'finalizadas' ? 'finalizada' : ''} com essa busca.</p></td></tr>`}</tbody></table></div>`;
    };
    pinta();

    el.querySelectorAll('[data-filtro]').forEach((b) => b.addEventListener('click', () => { camp.filtro = b.dataset.filtro; desenhaCampanhas(); }));
    $('[data-busca]', el).addEventListener('input', (e) => { camp.busca = e.target.value; pinta(); });
    $('[data-nova]', el).addEventListener('click', () => editaCampanha());
    $('[data-csv]', el).addEventListener('click', () => {
      const linhas = filtradas().filter((c) => !c.exemplo).map((c) => [c.favorita ? 'Sim' : '', c.campanha, c.cliente, c.tipo, c.status, num(c.qtd), num(c.valor).toFixed(2).replace('.', ','), dataBR(c.prazo), c.pagamento === 'pago' ? 'Pago' : 'Pendente', c.ativa === false ? 'Finalizada' : 'Ativa']);
      baixaCSV('campanhas', ['Favorita', 'Campanha', 'Cliente', 'Tipo', 'Status', 'Qtd', 'Valor (R$)', 'Prazo', 'Pagamento', 'Situação'], linhas);
    });
    lista.addEventListener('click', async (e) => {
      const ordena = e.target.closest('[data-ordena]');
      if (ordena) {
        if (camp.coluna === ordena.dataset.ordena) camp.sentido *= -1; else { camp.coluna = ordena.dataset.ordena; camp.sentido = 1; }
        pinta();
        return;
      }
      const tr = e.target.closest('tr[data-id]');
      const c = tr && todas.find((x) => String(x.id) === tr.dataset.id);
      if (!c) return;
      if (e.target.closest('[data-estrela]')) {
        if (await grava('campanhas', 'alterar', { favorita: !c.favorita }, c.id)) recarrega('campanhas');
        return;
      }
      editaCampanha(c);
    });
  }

  function editaCampanha(c) {
    const novo = !c;
    formulario({
      titulo: novo ? 'Adicionar campanha' : 'Editar campanha',
      valores: c || { tipo: 'Conteúdo', status: 'Briefing', qtd: 1, valor: 0, pagamento: 'pendente', ativa: true },
      campos: [
        { nome: 'campanha', rotulo: 'Campanha', obrigatorio: true },
        { nome: 'cliente', rotulo: 'Cliente', meia: true, sugestoes: (dados.marcas || []).filter((m) => !m.exemplo).map((m) => m.nome) },
        { nome: 'tipo', rotulo: 'Tipo', tipo: 'select', opcoes: [['Conteúdo', 'Conteúdo'], ['Publicidade', 'Publicidade']], meia: true },
        { nome: 'status', rotulo: 'Status', tipo: 'select', opcoes: FUNIL.map((s) => [s, s]), meia: true },
        { nome: 'prazo', rotulo: 'Prazo de entrega', tipo: 'date', meia: true, dica: 'Aparece sozinho no calendário.' },
        { nome: 'qtd', rotulo: 'Qtd de vídeos', tipo: 'number', passo: '1', padrao: 0, meia: true },
        { nome: 'valor', rotulo: 'Valor total (R$)', tipo: 'number', passo: '0.01', padrao: 0, meia: true },
        { nome: 'pagamento', rotulo: 'Pagamento', tipo: 'select', opcoes: [['pendente', 'Pendente'], ['pago', 'Pago']], meia: true },
        { nome: 'ativa', rotulo: 'Campanha ativa', tipo: 'caixa', meia: true },
        { nome: 'favorita', rotulo: 'Destacar com estrela', tipo: 'caixa', meia: true }
      ],
      aoSalvar: async (f) => {
        f.qtd = Math.max(0, Math.round(num(f.qtd)));
        f.valor = Math.max(0, num(f.valor));
        const ok = novo ? await grava('campanhas', 'inserir', f) : await grava('campanhas', 'alterar', f, c.id);
        if (ok) { recado(novo ? 'Campanha adicionada.' : 'Campanha salva.'); recarrega('campanhas'); }
        return ok;
      },
      aoApagar: novo ? null : async () => { const ok = await grava('campanhas', 'apagar', null, c.id); if (ok) { recado('Campanha apagada.'); recarrega('campanhas'); } return ok; },
      textoApagar: c ? `Apagar a campanha "${c.campanha}"? Isso não pode ser desfeito.` : ''
    });
  }

  /* =========================================================
     ABA 5: CHECKLIST PORTFÓLIO (conteúdo da js/biblioteca.js, sem mudar nada)
     ========================================================= */
  const B = window.Biblioteca || null;
  const chk = { sub: 'checklist', estilo: '', abertas: new Set() };
  const SUBABAS = [['checklist', 'Checklist do portfólio'], ['referencias', 'Referências de vídeo'], ['roteiros', 'Roteiros'], ['ideias', 'Ideias por nicho'], ['revisar', 'Revisar meu roteiro']];
  const codigoRef = (url) => codigoYoutube(url);

  async function alternaMarcado(chave, marcar) {
    if (marcar) dados.marcados.add(chave); else dados.marcados.delete(chave);
    try {
      const q = marcar
        ? banco.from('marcados').upsert({ chave, atualizado_em: new Date().toISOString() })
        : banco.from('marcados').delete().eq('chave', chave);
      const { error } = await q;
      if (error) throw error;
      return true;
    } catch (erro) {
      if (marcar) dados.marcados.delete(chave); else dados.marcados.add(chave);
      const e = explicaErro('marcados', erro);
      if (e.falta) { faltas.set('marcados', e.texto); mostraAvisos(); }
      recado('Não consegui salvar a marcação. ' + e.texto, true);
      return false;
    }
  }

  function desenhaChecklist() {
    const el = $('#aba-checklist');
    const subNoEndereco = location.hash.split('/')[1];
    if (SUBABAS.some(([v]) => v === subNoEndereco)) chk.sub = subNoEndereco;
    if (!B) { el.innerHTML = '<p class="vazio">Não encontrei o arquivo js/biblioteca.js, que traz o conteúdo desta aba.</p>'; return; }
    el.innerHTML = `<div class="abas-internas" role="tablist">${SUBABAS.map(([v, t]) => `<button type="button" role="tab" data-sub="${v}" aria-selected="${chk.sub === v}">${t}</button>`).join('')}</div><div data-sub-conteudo></div>`;
    el.querySelectorAll('[data-sub]').forEach((b) => b.addEventListener('click', () => { location.hash = 'checklist/' + b.dataset.sub; }));
    const alvo = $('[data-sub-conteudo]', el);
    ({ checklist: subChecklist, referencias: subReferencias, roteiros: subRoteiros, ideias: subIdeias, revisar: subRevisar })[chk.sub](alvo);
  }

  const marcadosDe = (prefixo, total) => { let n = 0; for (let i = 0; i < total; i++) if (dados.marcados.has(prefixo + i)) n++; return n; };
  const pct = (feitos, total) => (total > 0 ? Math.round((feitos / total) * 100) : 0);

  function subChecklist(alvo) {
    const secoes = B.CHECKLIST || [];
    const total = secoes.reduce((s, sec) => s + (sec.itens || []).length, 0);
    const feitos = secoes.reduce((s, sec) => s + marcadosDe(`checklist:${sec.id}:`, (sec.itens || []).length), 0);
    alvo.innerHTML = `
      <div class="geral"><b>${feitos} de ${total} itens prontos</b><div class="progresso" role="progressbar" aria-valuenow="${pct(feitos, total)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct(feitos, total)}%"></span></div><b>${pct(feitos, total)}%</b></div>
      ${secoes.map((sec) => {
        const n = (sec.itens || []).length;
        const f = marcadosDe(`checklist:${sec.id}:`, n);
        return `<details class="secao" data-secao="${esc(sec.id)}"${chk.abertas.has(sec.id) ? ' open' : ''}>
          <summary><span class="secao-emoji" aria-hidden="true">${esc(sec.emoji)}</span><span class="secao-nome">${esc(sec.nome)}</span>
            <span class="secao-conta">${f}/${n}</span><span class="secao-resumo">${esc(sec.resumo)}</span>
            <span class="progresso"><span style="width:${pct(f, n)}%"></span></span></summary>
          <div class="secao-corpo">
            <p class="porque"><b>Por que</b>${esc(sec.porque)}</p>
            ${(sec.itens || []).map((it, i) => {
              const chave = `checklist:${sec.id}:${i}`;
              return `<label class="marcar"><input type="checkbox" data-chave="${esc(chave)}"${dados.marcados.has(chave) ? ' checked' : ''}><span><em>${esc(it.t)}</em><small>${esc(it.d)}</small></span></label>`;
            }).join('')}
          </div></details>`;
      }).join('')}`;
    alvo.querySelectorAll('details.secao').forEach((d) => d.addEventListener('toggle', () => { if (d.open) chk.abertas.add(d.dataset.secao); else chk.abertas.delete(d.dataset.secao); }));
    alvo.onchange = async (e) => {
      const caixa = e.target.closest('[data-chave]');
      if (!caixa) return;
      await alternaMarcado(caixa.dataset.chave, caixa.checked);
      subChecklist(alvo);
    };
  }

  const CORES_REF = { coral: '#c9573b', rosa: '#b5577a', mostarda: '#b8892a', terra: '#8a5a3c', oliva: '#6b7a3a', areia: '#a8916b' };

  function subReferencias(alvo) {
    const refs = (B.REFERENCIAS || []).filter((r) => !chk.estilo || r.estilo === chk.estilo);
    const estilos = B.ESTILOS || [...new Set((B.REFERENCIAS || []).map((r) => r.estilo))];
    alvo.innerHTML = `
      <div class="chips" role="group" aria-label="Filtrar por estilo">${[['', 'Todos'], ...estilos.map((s) => [s, s])].map(([v, t]) => `<button type="button" data-estilo="${esc(v)}" aria-pressed="${chk.estilo === v}">${esc(t)}</button>`).join('')}</div>
      <div class="grade-refs">${refs.map((r) => {
        const yt = codigoRef(r.youtube);
        return `<button type="button" class="ref" data-ref="${esc(r.id)}">
          <div class="ref-capa" style="background:${CORES_REF[r.cor] || 'var(--marrom-escuro)'}">
            ${yt ? `<img src="https://i.ytimg.com/vi/${esc(yt)}/hqdefault.jpg" alt="" loading="lazy">` : ''}
            <span class="ref-emoji" aria-hidden="true">${esc(r.emoji)}</span><span class="ref-dur">${esc(r.duracao)}</span>
            <span class="ref-texto"><span class="ref-estilo">${esc(r.estilo)}</span><b>${esc(r.titulo)}</b><small>${esc(r.marca)}</small></span>
          </div></button>`;
      }).join('')}</div>`;
    alvo.querySelectorAll('[data-estilo]').forEach((b) => b.addEventListener('click', () => { chk.estilo = b.dataset.estilo; subReferencias(alvo); }));
    alvo.querySelectorAll('[data-ref]').forEach((b) => b.addEventListener('click', () => fichaReferencia((B.REFERENCIAS || []).find((r) => r.id === b.dataset.ref))));
  }

  /* os textos "o" da biblioteca já vêm com <b> e <em>, por isso entram como HTML */
  const blocosTempo = (lista) => `<ol class="blocos-tempo">${(lista || []).map((b) => `<li><span class="tempo">${esc(b.t)}</span><span>${b.o}</span></li>`).join('')}</ol>`;

  function fichaReferencia(r) {
    if (!r) return;
    const audiencia = ((B.AUDIENCIAS || []).find((a) => a.v === r.audiencia) || {}).t || r.audiencia;
    const corpo = `<div class="janela-corpo ficha">
      <p class="nota">${esc(r.emoji)} ${esc(r.estilo)} · ${esc(audiencia)} · ${esc(r.duracao)} · ${esc(r.marca)}</p>
      <h3>Gancho</h3><p class="gancho">${esc(r.gancho)}</p>
      <h3>Por que funciona</h3><p>${esc(r.porque)}</p>
      <h3>Diferencial</h3><p>${esc(r.diferencial)}</p>
      <h3>Erro comum</h3><p>${esc(r.erro)}</p>
      <h3>Roteiro</h3>${blocosTempo(r.roteiro)}
    </div>
    <div class="janela-pe"><button type="button" class="botao" data-fecha>Fechar</button>
      ${r.youtube ? `<a class="botao principal" href="${esc(r.youtube)}" target="_blank" rel="noopener">${ic('play')} Assistir</a>` : ''}</div>`;
    janela({ titulo: r.titulo, corpo, larga: true });
  }

  function subRoteiros(alvo) {
    alvo.innerHTML = (B.TIPOS || []).map((t) => `<details class="secao">
      <summary><span class="secao-emoji" aria-hidden="true">${esc(t.emoji)}</span><span class="secao-nome">${esc(t.nome)}</span>
        <span class="secao-conta">${esc(t.duracao)}</span><span class="secao-resumo">${esc(t.porque)}</span></summary>
      <div class="secao-corpo">
        <p class="porque"><b>Quando usar</b>${esc(t.porque)}</p>
        ${blocosTempo(t.beats)}
        ${(t.erros || []).length ? `<p class="nota" style="margin-top:12px;font-weight:600;color:var(--marrom-escuro)">Erros comuns</p><ul class="lista-erros">${t.erros.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}
      </div></details>`).join('');
  }

  function subIdeias(alvo) {
    alvo.innerHTML = `
      ${(B.COMO_USAR || []).length ? `<details class="secao"><summary><span class="secao-emoji" aria-hidden="true">✍️</span><span class="secao-nome">Como usar os ganchos</span><span class="secao-conta"></span><span class="secao-resumo">${plural(B.COMO_USAR.length, 'dica', 'dicas')}</span></summary>
        <div class="secao-corpo"><ul class="lista-erros">${B.COMO_USAR.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></div></details>` : ''}
      <div class="grade-nichos">${(B.NICHOS || []).map((n) => `<div class="cartao">
        <div class="cartao-titulo"><h2>${esc(n.emoji)} ${esc(n.nome)}</h2></div>
        ${(n.ideias || []).map((i) => `<div class="ideia"><b>${esc(i.t)}</b><q>${esc(i.gancho)}</q></div>`).join('')}
      </div>`).join('')}</div>`;
  }

  function subRevisar(alvo) {
    let texto = '';
    try { texto = localStorage.getItem('wal-roteiro-revisao') || ''; } catch (_) {}
    const blocos = B.REVISAO || [];
    const total = blocos.reduce((s, b) => s + (b.itens || []).length, 0);
    const feitos = blocos.reduce((s, b, bi) => s + marcadosDe(`revisao:${bi}:`, (b.itens || []).length), 0);
    const palavras = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);
    alvo.innerHTML = `<div class="revisar">
      <div>
        <label for="roteiro" class="nota" style="display:block;margin-bottom:6px">Cole aqui o seu roteiro <span data-palavras>(${plural(palavras(texto), 'palavra', 'palavras')})</span></label>
        <textarea id="roteiro" placeholder="Cole o roteiro aqui. Ele fica guardado neste navegador.">${esc(texto)}</textarea>
      </div>
      <div>
        <div class="geral"><b>${feitos} de ${total} conferidos</b><div class="progresso"><span style="width:${pct(feitos, total)}%"></span></div>
          <button type="button" class="botao" data-limpa>Começar revisão nova</button></div>
        ${blocos.map((b, bi) => `<div class="cartao" style="margin-bottom:10px">
          <div class="cartao-titulo"><h2>${esc(b.emoji)} ${esc(b.bloco)}</h2><span class="contagem">${marcadosDe(`revisao:${bi}:`, (b.itens || []).length)}/${(b.itens || []).length}</span></div>
          ${(b.itens || []).map((it, i) => { const chave = `revisao:${bi}:${i}`; return `<label class="marcar"><input type="checkbox" data-chave="${chave}"${dados.marcados.has(chave) ? ' checked' : ''}><span><em>${esc(it.t)}</em><small>${esc(it.d)}</small></span></label>`; }).join('')}
        </div>`).join('')}
      </div></div>`;
    const area = $('#roteiro', alvo);
    area.addEventListener('input', () => {
      try { localStorage.setItem('wal-roteiro-revisao', area.value); } catch (_) {}
      $('[data-palavras]', alvo).textContent = `(${plural(palavras(area.value), 'palavra', 'palavras')})`;
    });
    alvo.onchange = async (e) => {
      const caixa = e.target.closest('[data-chave]');
      if (!caixa) return;
      await alternaMarcado(caixa.dataset.chave, caixa.checked);
      subRevisar(alvo);
    };
    $('[data-limpa]', alvo).addEventListener('click', async () => {
      if (!confirm('Desmarcar todos os itens da revisão e limpar o roteiro?')) return;
      const chaves = [...dados.marcados].filter((k) => k.startsWith('revisao:'));
      for (const k of chaves) await alternaMarcado(k, false);
      try { localStorage.removeItem('wal-roteiro-revisao'); } catch (_) {}
      subRevisar(alvo);
    });
  }

  /* =========================================================
     ABA: CUPONS (aparecem sozinhos no link da bio)
     O link da bio mostra só os cupons ativos e dentro da validade,
     na ordem desta lista.
     ========================================================= */
  const LINK_BIO = 'https://waalmeireles.github.io/#cupons';
  /* desconto escrito só com número vira "10% OFF" (igual ao link da bio) */
  const descontoBonito = (d) => {
    const t = String(d == null ? '' : d).trim();
    if (/^\d+([.,]\d+)?$/.test(t)) return `${t.replace('.', ',')}% OFF`;
    if (/^\d+([.,]\d+)?\s*%$/.test(t)) return `${t.replace(/\s+/g, '')} OFF`;
    return t;
  };
  const situacaoCupom = (c) => {
    if (c.ativo === false) return { classe: 'cupom-pausado', texto: 'escondido' };
    if (c.validade && String(c.validade).slice(0, 10) < hojeISO()) return { classe: 'cupom-vencido', texto: 'vencido' };
    return { classe: 'cupom-no-ar', texto: 'no ar' };
  };

  function desenhaCupons() {
    const el = $('#aba-cupons');
    if (dados.cupons === null) {
      el.innerHTML = semTabela('cupons', 'Esta aba precisa da tabela "cupons" no banco. Rode o arquivo cupons.sql no Supabase (SQL Editor) e recarregue esta página.');
      return;
    }
    const cupons = dados.cupons.slice().sort((a, b) => num(a.ordem) - num(b.ordem) || String(a.criado_em || '').localeCompare(String(b.criado_em || '')));
    const noAr = cupons.filter((c) => situacaoCupom(c).texto === 'no ar').length;
    const vencidos = cupons.filter((c) => situacaoCupom(c).texto === 'vencido').length;

    el.innerHTML = `
      <dl class="numeros" style="--colunas:3">
        <div><dt>No link da bio agora</dt><dd>${noAr}</dd></div>
        <div><dt>Cadastrados</dt><dd>${cupons.length}</dd></div>
        <div><dt>Vencidos</dt><dd>${vencidos}${vencidos ? '<small>somem sozinhos da bio</small>' : ''}</dd></div>
      </dl>
      <div class="cartao">
        <div class="cartao-titulo">
          <h2>Meus cupons e links de afiliada</h2>
          <div class="acoes" style="gap:8px">
            <a class="botao" href="${LINK_BIO}" target="_blank" rel="noopener">${ic('externo')} Ver no link da bio</a>
            <button type="button" class="botao principal" data-novo-cupom>${ic('mais')} Adicionar cupom ou link</button>
          </div>
        </div>
        <p class="nota" style="margin-bottom:10px">O que estiver "no ar" aparece no seu link da bio na hora, nesta ordem. Arraste pela alcinha para mudar a ordem, use o olhinho para esconder sem apagar. Cupom vencido some sozinho da bio.</p>
        ${cupons.length ? `<div class="tabela-caixa"><table>
          <thead><tr><th class="curto"><span class="sr">Ordem</span></th><th>Loja, curso ou serviço</th><th>Desconto</th><th>Cupom</th><th>Validade</th><th>Situação</th><th class="curto"><span class="sr">Ações</span></th></tr></thead>
          <tbody>${cupons.map((c) => {
            const s = situacaoCupom(c);
            return `<tr data-id="${esc(c.id)}" class="${c.ativo === false ? 'escondido' : ''}">
              <td class="curto"><button type="button" class="icone-botao alca" aria-label="Arrastar para mudar a ordem (ou use as setas do teclado)">${ic('alca')}</button></td>
              <td><b style="font-weight:500">${esc(c.marca)}</b><span class="sub trunca" title="${esc(c.descricao || '')}">${esc(c.descricao || '')}</span></td>
              <td>${esc(descontoBonito(c.desconto))}</td>
              <td>${c.codigo ? `<code class="codigo-cupom">${esc(c.codigo)}</code>` : '<span class="sub">só link</span>'}</td>
              <td style="white-space:nowrap">${c.validade ? dataBR(c.validade) : '<span class="sub">sem prazo</span>'}</td>
              <td><span class="pilula ${s.classe}">${s.texto}</span></td>
              <td class="curto"><div class="acoes">
                ${c.link ? `<a class="icone-botao" href="${esc(c.link)}" target="_blank" rel="noopener" aria-label="Testar o link">${ic('externo')}</a>` : ''}
                <button type="button" class="icone-botao olho${c.ativo === false ? ' desligado' : ''}" data-olho aria-pressed="${c.ativo !== false}" aria-label="${c.ativo === false ? 'Escondido da bio. Clique para mostrar' : 'Visível na bio. Clique para esconder'}">${ic(c.ativo === false ? 'olhoFechado' : 'olho')}</button>
                <button type="button" class="icone-botao" data-edita aria-label="Editar">${ic('editar')}</button>
                <button type="button" class="icone-botao" data-apaga aria-label="Apagar">${ic('apagar')}</button>
              </div></td></tr>`;
          }).join('')}</tbody></table></div>`
          : '<p class="vazio">Nada cadastrado ainda. Clique em "Adicionar cupom ou link" e ele já aparece no seu link da bio.</p>'}
      </div>`;

    $('[data-novo-cupom]', el).addEventListener('click', () => editaCupom());
    const tbody = $('tbody', el);
    if (!tbody) return;
    const acha = (tr) => cupons.find((c) => String(c.id) === tr.dataset.id);
    tbody.addEventListener('click', async (e) => {
      const tr = e.target.closest('tr[data-id]');
      const c = tr && acha(tr);
      if (!c) return;
      if (e.target.closest('[data-olho]')) {
        if (await grava('cupons', 'alterar', { ativo: c.ativo === false }, c.id)) { recado(c.ativo === false ? 'Cupom de volta na bio.' : 'Cupom escondido da bio.'); recarrega('cupons'); }
      } else if (e.target.closest('[data-edita]')) {
        editaCupom(c);
      } else if (e.target.closest('[data-apaga]')) {
        if (confirm(`Apagar "${c.marca}"? Isso não pode ser desfeito.`) && await grava('cupons', 'apagar', null, c.id)) { recado('Apagado.'); recarrega('cupons'); }
      }
    });

    /* arrastar para mudar a ordem (mouse, dedo ou setas do teclado) */
    let tempo;
    const salva = () => {
      clearTimeout(tempo);
      tempo = setTimeout(async () => {
        const mudancas = $$('tr[data-id]', tbody).map((tr, i) => ({ id: tr.dataset.id, ordem: i + 1 }))
          .filter(({ id, ordem }) => { const c = cupons.find((x) => String(x.id) === id); return c && num(c.ordem) !== ordem; });
        if (!mudancas.length) return;
        const ok = await Promise.all(mudancas.map(({ id, ordem }) => grava('cupons', 'alterar', { ordem }, id)));
        if (ok.every(Boolean)) recado('Ordem salva. A bio já mostra assim.');
        recarrega('cupons');
      }, 350);
    };
    $$('.alca', tbody).forEach((alca) => {
      alca.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const linha = alca.closest('tr');
        linha.classList.add('arrastando');
        alca.setPointerCapture(e.pointerId);
        const mover = (ev) => {
          const alvo = document.elementFromPoint(ev.clientX, ev.clientY);
          const tr = alvo && alvo.closest('tr[data-id]');
          if (!tr || tr === linha || tr.parentNode !== tbody) return;
          const r = tr.getBoundingClientRect();
          tbody.insertBefore(linha, ev.clientY > r.top + r.height / 2 ? tr.nextSibling : tr);
        };
        const soltar = () => {
          alca.removeEventListener('pointermove', mover); alca.removeEventListener('pointerup', soltar); alca.removeEventListener('pointercancel', soltar);
          linha.classList.remove('arrastando'); salva();
        };
        alca.addEventListener('pointermove', mover); alca.addEventListener('pointerup', soltar); alca.addEventListener('pointercancel', soltar);
      });
      alca.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        e.preventDefault();
        const linha = alca.closest('tr');
        const vizinho = e.key === 'ArrowUp' ? linha.previousElementSibling : linha.nextElementSibling;
        if (!vizinho) return;
        tbody.insertBefore(linha, e.key === 'ArrowUp' ? vizinho : vizinho.nextSibling);
        alca.focus(); salva();
      });
    });
  }

  function editaCupom(c) {
    const novo = !c;
    const maiorOrdem = Math.max(0, ...(dados.cupons || []).map((x) => num(x.ordem)));
    formulario({
      titulo: novo ? 'Adicionar cupom ou link' : 'Editar cupom ou link',
      valores: c || { ativo: true },
      campos: [
        { nome: 'marca', rotulo: 'Nome (loja, curso ou serviço)', obrigatorio: true, meia: true, placeholder: 'Ex: Deliriyou ou Edição com Claude' },
        { nome: 'desconto', rotulo: 'Desconto (se tiver)', meia: true, placeholder: 'Ex: 10% OFF ou Frete grátis', dica: 'Se escrever só o número (10), vira 10% OFF.' },
        { nome: 'codigo', rotulo: 'Código do cupom (se tiver)', meia: true, placeholder: 'Ex: WAL10', dica: 'Deixe vazio se for só link.' },
        { nome: 'validade', rotulo: 'Válido até', tipo: 'date', meia: true, dica: 'Opcional. Depois dessa data o cupom some sozinho da bio.' },
        { nome: 'link', rotulo: 'Seu link de afiliada', tipo: 'url', placeholder: 'https://...', dica: 'Para onde a pessoa vai ao tocar na setinha.' },
        { nome: 'descricao', rotulo: 'Frase curtinha (opcional)', placeholder: 'Ex: na primeira compra do app' },
        { nome: 'ativo', rotulo: 'Mostrar no link da bio', tipo: 'caixa' }
      ],
      aoSalvar: async (f) => {
        if (!f.codigo && !f.link) { recado('Coloque o código do cupom ou o link (ou os dois).', true); return false; }
        if (f.link && !/^https?:\/\//i.test(f.link)) f.link = 'https://' + f.link;
        if (f.codigo) f.codigo = f.codigo.replace(/\s+/g, '').toUpperCase();
        if (f.desconto) f.desconto = descontoBonito(f.desconto);
        const ok = novo ? await grava('cupons', 'inserir', { ...f, ordem: maiorOrdem + 1 }) : await grava('cupons', 'alterar', f, c.id);
        if (ok) { recado(novo ? 'Adicionado. Já está no link da bio!' : 'Salvo.'); recarrega('cupons'); }
        return ok;
      },
      aoApagar: novo ? null : async () => { const ok = await grava('cupons', 'apagar', null, c.id); if (ok) { recado('Cupom apagado.'); recarrega('cupons'); } return ok; }
    });
  }

  /* =========================================================
     ABA: PORTFÓLIO ARTÍSTICO
     Visitas do site artístico (as linhas de "visitas" com página /artistico)
     e duas listas simples: eventos e empresas trabalhadas.
     O site artístico grava a linguagem aberta na página de trabalhos
     (/artistico/linguagem.html?tipo=teatro). Quem abriu a linguagem vindo
     da página inicial fica com origem "Dentro do site": conta para a
     linguagem, mas não como uma visita nova.
     ========================================================= */
  /* =========================================================
     ABA: PAGAMENTOS
     Os pagamentos ficam no site Agenda Criativa; esta aba leva até lá.
     ========================================================= */
  /* =========================================================
     ABA: SITES
     Lista simples dos sites onde você costuma ter campanhas
     (tabela "sites", criada pelo sites.sql).
     ========================================================= */
  const CAMPOS_SITE = [
    { nome: 'nome', rotulo: 'Nome do site', obrigatorio: true, placeholder: 'Ex: Squid' },
    { nome: 'link', rotulo: 'Link', tipo: 'url', placeholder: 'https://...' },
    { nome: 'obs', rotulo: 'Observação (opcional)', tipo: 'textarea' }
  ];
  const linkCompleto = (l) => { const t = String(l || '').trim(); return !t ? '' : /^https?:\/\//i.test(t) ? t : 'https://' + t; };
  const linkCurto = (l) => linkCompleto(l).replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

  function desenhaSites() {
    const el = $('#aba-sites');
    const lista = dados.sites;
    el.innerHTML = `<div class="cartao">
        <div class="cartao-titulo"><h2>Sites onde tenho campanhas</h2>
          <button type="button" class="botao principal" data-novo>${ic('mais')} Adicionar site</button></div>
        ${lista === null ? semTabela('sites', 'Esta aba precisa da tabela "sites". Rode o arquivo sites.sql no Supabase (SQL Editor) e recarregue esta página.')
          : lista.length ? `<div class="tabela-caixa"><table>
            <thead><tr><th>Site</th><th>Link</th><th class="curto"><span class="sr">Ações</span></th></tr></thead>
            <tbody>${lista.slice().sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR')).map((s) => `<tr data-id="${esc(s.id)}">
              <td><b style="font-weight:500">${esc(s.nome || '')}</b>${s.obs ? `<span class="sub trunca" title="${esc(s.obs)}">${esc(s.obs)}</span>` : ''}</td>
              <td>${s.link ? `<a href="${esc(linkCompleto(s.link))}" target="_blank" rel="noopener">${esc(linkCurto(s.link))} <span style="display:inline-block;width:13px;height:13px;vertical-align:-1px">${ic('externo').replace('class="ic"', 'class="ic" style="width:13px;height:13px"')}</span></a>` : ''}</td>
              <td class="curto"><div class="acoes">
                <button type="button" class="icone-botao" data-edita aria-label="Editar ${esc(s.nome || '')}">${ic('editar')}</button>
                <button type="button" class="icone-botao" data-apaga aria-label="Apagar ${esc(s.nome || '')}">${ic('apagar')}</button>
              </div></td></tr>`).join('')}</tbody></table></div>`
          : '<p class="vazio">Os sites onde você costuma ter campanhas entram aqui, com o link para abrir direto.</p>'}
      </div>`;
    const novo = $('[data-novo]', el);
    if (novo) novo.addEventListener('click', () => editaSite());
    /* o clique fica no cartão (que é refeito a cada desenho), para não juntar cliques repetidos */
    $('.cartao', el).addEventListener('click', async (e) => {
      const tr = e.target.closest('tr[data-id]');
      const s = tr && (dados.sites || []).find((x) => String(x.id) === tr.dataset.id);
      if (!s) return;
      if (e.target.closest('[data-edita]')) editaSite(s);
      else if (e.target.closest('[data-apaga]')) {
        if (confirm(`Apagar "${s.nome}"? Isso não pode ser desfeito.`) && await grava('sites', 'apagar', null, s.id)) { recado('Apagado.'); recarrega('sites'); }
      }
    });
  }

  function editaSite(s) {
    const novo = !s;
    formulario({
      titulo: novo ? 'Novo site' : 'Editar site',
      valores: s || {},
      campos: CAMPOS_SITE,
      aoSalvar: async (f) => {
        f.link = linkCompleto(f.link) || null;
        const ok = novo ? await grava('sites', 'inserir', f) : await grava('sites', 'alterar', f, s.id);
        if (ok) { recado(novo ? 'Adicionado.' : 'Salvo.'); recarrega('sites'); }
        return ok;
      },
      aoApagar: novo ? null : async () => { const ok = await grava('sites', 'apagar', null, s.id); if (ok) { recado('Apagado.'); recarrega('sites'); } return ok; }
    });
  }

  const LINK_PAGAMENTOS ='https://agenda-criativa-front.vercel.app/painel';
  function desenhaPagamentos() {
    $('#aba-pagamentos').innerHTML = `<div class="cartao">
        <div class="cartao-titulo"><h2>Meus pagamentos</h2></div>
        <p class="nota" style="margin-bottom:14px">Os seus pagamentos ficam no painel da Agenda Criativa. O botão abre ele numa aba nova, e este painel continua aberto aqui.</p>
        <a class="botao principal" href="${LINK_PAGAMENTOS}" target="_blank" rel="noopener">${ic('externo')} Abrir meu painel de pagamentos</a>
      </div>`;
  }

  const LINK_ARTISTICO = 'https://waalmeireles.github.io/artistico/';
  const LINGUAGENS = [['performance', 'Performance'], ['teatro', 'Teatro'], ['circo', 'Circo']];
  const DENTRO_DO_SITE = 'Dentro do site';
  const LISTAS_ART = {
    eventos: {
      tabela: 'artistico_eventos', titulo: 'Eventos', botao: 'Adicionar evento', novo: 'Novo evento', editar: 'Editar evento',
      vazio: 'Festivais, mostras, apresentações e oficinas que você fez entram aqui.',
      colunas: [['nome', 'Evento'], ['data', 'Data'], ['local', 'Local']],
      campos: [
        { nome: 'nome', rotulo: 'Evento', obrigatorio: true, placeholder: 'Ex: Festival de Teatro de Brasília' },
        { nome: 'data', rotulo: 'Data', tipo: 'date', meia: true },
        { nome: 'local', rotulo: 'Local', meia: true, placeholder: 'Cidade ou espaço' },
        { nome: 'obs', rotulo: 'O que você fez (opcional)', tipo: 'textarea' }
      ],
      ordem: (a, b) => String(b.data || '').localeCompare(String(a.data || ''))
    },
    empresas: {
      tabela: 'artistico_empresas', titulo: 'Empresas trabalhadas', botao: 'Adicionar empresa', novo: 'Nova empresa', editar: 'Editar empresa',
      vazio: 'Companhias, produtoras, grupos e marcas com quem você já trabalhou.',
      colunas: [['nome', 'Empresa'], ['trabalho', 'O que você fez'], ['periodo', 'Quando']],
      campos: [
        { nome: 'nome', rotulo: 'Empresa', obrigatorio: true, placeholder: 'Ex: Cia. Circo Roda Viva' },
        { nome: 'trabalho', rotulo: 'O que você fez', meia: true, placeholder: 'Ex: atriz, produção' },
        { nome: 'periodo', rotulo: 'Quando', meia: true, placeholder: 'Ex: 2023 ou 2021 a 2024' },
        { nome: 'obs', rotulo: 'Observação (opcional)', tipo: 'textarea' }
      ],
      ordem: (a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR')
    }
  };

  function desenhaArtistico() {
    const el = $('#aba-artistico');
    const doArtistico = (dados.visitas || []).filter(eArtistico);
    const visitas = doArtistico.filter((v) => v.origem !== DENTRO_DO_SITE);
    /* quantas vezes cada linguagem foi aberta nos últimos 14 dias */
    const porLinguagem = new Map(LINGUAGENS.map(([k]) => [k, 0]));
    doArtistico.forEach((v) => {
      const m = String(v.pagina || '').match(/[?&]tipo=([a-z]+)/);
      if (m && porLinguagem.has(m[1])) porLinguagem.set(m[1], porLinguagem.get(m[1]) + 1);
    });
    const rankLing = LINGUAGENS.map(([k, nome]) => [nome, porLinguagem.get(k)]).sort((a, b) => b[1] - a[1]);
    const totalLing = rankLing.reduce((s, [, n]) => s + n, 0);
    const empateLing = totalLing > 0 && rankLing[1][1] === rankLing[0][1];
    const dias = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); dias.push({ iso: isoLocal(d), dia: d.getDate(), n: 0 }); }
    const porDia = new Map(dias.map((d) => [d.iso, d]));
    const origens = new Map();
    visitas.forEach((v) => {
      const dia = porDia.get(isoLocal(new Date(v.data)));
      if (dia) dia.n += 1;
      const o = (v.origem || 'Direto').trim() || 'Direto';
      origens.set(o, (origens.get(o) || 0) + 1);
    });
    const total14 = dias.reduce((s, d) => s + d.n, 0);
    const rankOrigens = [...origens.entries()].sort((a, b) => b[1] - a[1]);
    const semVisitas = dados.visitas === null ? 'Sem dados' : null;
    const qtd = (k) => (dados.art[k] === null ? 'Sem dados' : dados.art[k].length);

    const cartaoLista = (k) => {
      const L = LISTAS_ART[k];
      const linhas = dados.art[k];
      const celula = (l, c) => (c === 'data' ? (l.data ? dataBR(l.data) : '') : esc(l[c] || ''));
      return `<div class="cartao" data-lista="${k}">
        <div class="cartao-titulo"><h2>${L.titulo}</h2>
          <button type="button" class="botao principal" data-novo>${ic('mais')} ${L.botao}</button></div>
        ${linhas === null ? semTabela(L.tabela, `Esta parte precisa da tabela "${L.tabela}". Rode o arquivo artistico.sql no Supabase (SQL Editor) e recarregue esta página.`)
          : linhas.length ? `<div class="tabela-caixa"><table>
            <thead><tr>${L.colunas.map(([, t]) => `<th>${t}</th>`).join('')}<th class="curto"><span class="sr">Ações</span></th></tr></thead>
            <tbody>${linhas.slice().sort(L.ordem).map((l) => `<tr data-id="${esc(l.id)}">
              ${L.colunas.map(([c], i) => `<td${c === 'data' ? ' style="white-space:nowrap"' : ''}>${i === 0 ? `<b style="font-weight:500">${celula(l, c)}</b>${l.obs ? `<span class="sub trunca" title="${esc(l.obs)}">${esc(l.obs)}</span>` : ''}` : celula(l, c)}</td>`).join('')}
              <td class="curto"><div class="acoes">
                <button type="button" class="icone-botao" data-edita aria-label="Editar">${ic('editar')}</button>
                <button type="button" class="icone-botao" data-apaga aria-label="Apagar">${ic('apagar')}</button>
              </div></td></tr>`).join('')}</tbody></table></div>`
          : `<p class="vazio">${L.vazio}</p>`}
      </div>`;
    };

    el.innerHTML = `
      <dl class="numeros" style="--colunas:5">
        <div><dt>Visitas em 14 dias</dt><dd>${semVisitas || total14}</dd></div>
        <div><dt>Visitas hoje</dt><dd>${semVisitas || dias[dias.length - 1].n}</dd></div>
        <div><dt>Linguagem mais vista</dt><dd>${totalLing ? empateLing ? `Empate<small>${plural(rankLing[0][1], 'vez', 'vezes')} cada</small>` : `${rankLing[0][0]}<small>${plural(rankLing[0][1], 'vez', 'vezes')}</small>` : 'Sem dados'}</dd></div>
        <div><dt>Eventos</dt><dd>${qtd('eventos')}</dd></div>
        <div><dt>Empresas</dt><dd>${qtd('empresas')}</dd></div>
      </dl>
      <div class="duas-colunas">
        <div class="cartao">
          <div class="cartao-titulo"><h2>Visitas nos últimos 14 dias</h2>
            <a class="botao" href="${LINK_ARTISTICO}" target="_blank" rel="noopener">${ic('externo')} Ver o site</a></div>
          ${dados.visitas === null ? semTabela('visitas') : total14 === 0
            ? '<p class="vazio">Quando as pessoas visitarem o seu portfólio artístico, cada dia dos últimos 14 vira uma barrinha aqui.</p>'
            : graficoVisitas(dias)}
        </div>
        <div class="cartao">
          <div class="cartao-titulo"><h2>Por onde chegaram</h2></div>
          ${dados.visitas === null ? semTabela('visitas') : rankOrigens.length
            ? `<ul class="origens">${rankOrigens.slice(0, 8).map(([nome, n]) => {
                const pct = Math.round((n / total14) * 100) || 0;
                return `<li><span>${esc(nome)}</span><b>${n} <small>(${pct}%)</small></b><span class="trilho"><span style="width:${pct}%"></span></span></li>`;
              }).join('')}</ul>`
            : '<p class="vazio">Aqui vai aparecer de onde as pessoas vieram: Instagram, link da bio, Google ou direto pelo endereço.</p>'}
        </div>
      </div>
      <div class="cartao">
        <div class="cartao-titulo"><h2>Linguagens mais vistas nos últimos 14 dias</h2></div>
        ${dados.visitas === null ? semTabela('visitas') : totalLing
          ? `<ul class="origens">${rankLing.map(([nome, n]) => {
              const pct = Math.round((n / totalLing) * 100) || 0;
              return `<li><span>${nome}</span><b>${n} <small>(${pct}%)</small></b><span class="trilho"><span style="width:${pct}%"></span></span></li>`;
            }).join('')}</ul>`
          : '<p class="vazio">Quando alguém abrir Teatro, Circo ou Performance no seu site, aparece aqui qual delas estão vendo mais.</p>'}
      </div>
      ${cartaoLista('eventos')}
      ${cartaoLista('empresas')}`;

    ligaGrafico(el);
    $$('[data-lista]', el).forEach((cartao) => {
      const k = cartao.dataset.lista;
      $('[data-novo]', cartao).addEventListener('click', () => editaArtistico(k));
      cartao.addEventListener('click', async (e) => {
        const tr = e.target.closest('tr[data-id]');
        const l = tr && (dados.art[k] || []).find((x) => String(x.id) === tr.dataset.id);
        if (!l) return;
        if (e.target.closest('[data-edita]')) editaArtistico(k, l);
        else if (e.target.closest('[data-apaga]')) {
          if (confirm(`Apagar "${l.nome}"? Isso não pode ser desfeito.`) && await grava(LISTAS_ART[k].tabela, 'apagar', null, l.id)) { recado('Apagado.'); recarrega('art_' + k); }
        }
      });
    });
  }

  function editaArtistico(k, l) {
    const L = LISTAS_ART[k];
    const novo = !l;
    formulario({
      titulo: novo ? L.novo : L.editar,
      valores: l || {},
      campos: L.campos,
      aoSalvar: async (f) => {
        const ok = novo ? await grava(L.tabela, 'inserir', f) : await grava(L.tabela, 'alterar', f, l.id);
        if (ok) { recado(novo ? 'Adicionado.' : 'Salvo.'); recarrega('art_' + k); }
        return ok;
      },
      aoApagar: novo ? null : async () => { const ok = await grava(L.tabela, 'apagar', null, l.id); if (ok) { recado('Apagado.'); recarrega('art_' + k); } return ok; }
    });
  }

  /* =========================================================
     ABA 6: TRANSCRIÇÕES
     Guarda vídeos de referência (YouTube, Instagram, TikTok) com o
     roteiro transcrito e as suas observações. A transcrição é feita no
     TokScript: o botão abre o site já com o link do vídeo.
     ========================================================= */
  const PLATAFORMAS = { youtube: 'YouTube', instagram: 'Instagram', tiktok: 'TikTok', outra: 'Outro site' };
  const estadoTransc = { atual: null, busca: '', sujo: false };

  /* descobre a plataforma e monta o endereço do vídeo para tocar dentro do painel */
  function lerLink(link) {
    const t = String(link || '').trim();
    const yt = codigoYoutube(t);
    if (yt && /youtu/i.test(t)) return { plataforma: 'youtube', embed: `https://www.youtube.com/embed/${yt}?rel=0&playsinline=1` };
    const ig = t.match(/instagram\.com\/(?:[\w.]+\/)?(reels?|p|tv)\/([\w-]+)/i);
    if (ig) return { plataforma: 'instagram', embed: `https://www.instagram.com/${ig[1].toLowerCase() === 'p' ? 'p' : 'reel'}/${ig[2]}/embed` };
    if (/tiktok\.com/i.test(t)) {
      const tk = t.match(/\/video\/(\d+)/);
      return { plataforma: 'tiktok', embed: tk ? `https://www.tiktok.com/embed/v2/${tk[1]}` : '' };
    }
    return { plataforma: 'outra', embed: '' };
  }
  const linkTokscript = (link) => 'https://tokscript.com/' + String(link || '').trim();
  const nomeTransc = (t) => t.titulo || `${PLATAFORMAS[t.plataforma] || 'Vídeo'} de ${dataBR(String(t.criado_em || '').slice(0, 10))}`;

  window.addEventListener('beforeunload', (e) => { if (estadoTransc.sujo) { e.preventDefault(); e.returnValue = ''; } });

  function desenhaTranscricoes() {
    const el = $('#aba-transcricoes');
    /* texto não salvo continua na tela quando você vai em outra aba e volta */
    if (estadoTransc.sujo && $('[data-detalhe]', el)) return;
    if (dados.transcricoes === null) {
      el.innerHTML = semTabela('transcricoes', 'Esta aba precisa da tabela "transcricoes" no banco. Rode o arquivo transcricoes.sql no Supabase (SQL Editor) e recarregue esta página.');
      return;
    }
    const todas = dados.transcricoes.slice().sort((a, b) => String(b.criado_em || '').localeCompare(String(a.criado_em || '')));
    if (estadoTransc.atual && !todas.some((t) => String(t.id) === estadoTransc.atual)) estadoTransc.atual = null;
    if (!estadoTransc.atual && todas.length) estadoTransc.atual = String(todas[0].id);

    el.innerHTML = `
      <form class="transc-novo cartao" data-novo novalidate>
        <label for="transc-link"><b>Novo vídeo de referência</b><span class="nota">Cole o link de um vídeo do YouTube, Instagram ou TikTok.</span></label>
        <div class="transc-novo-linha">
          <input class="campo" id="transc-link" type="url" placeholder="https://www.instagram.com/reel/..." autocomplete="off">
          <button type="submit" class="botao principal">${ic('mais')} Salvar link</button>
        </div>
        <p class="erro-janela" hidden></p>
      </form>
      <div class="transc-grade">
        <div class="transc-lista">
          <label class="busca"><span class="sr">Buscar</span>${ic('busca')}<input type="search" placeholder="Buscar no título, roteiro ou observações" value="${esc(estadoTransc.busca)}" data-busca></label>
          <ul data-itens></ul>
        </div>
        <div class="transc-detalhe" data-detalhe></div>
      </div>`;

    /* SALVAR LINK NOVO */
    const formNovo = $('[data-novo]', el);
    formNovo.addEventListener('submit', async (e) => {
      e.preventDefault();
      const erro = $('.erro-janela', formNovo);
      let link = $('#transc-link').value.trim();
      erro.hidden = true;
      if (!link) { erro.textContent = 'Cole o link do vídeo primeiro.'; erro.hidden = false; return; }
      if (!/^https?:\/\//i.test(link)) link = 'https://' + link;
      if (!sairSemPerder()) return;
      const id = (crypto.randomUUID && crypto.randomUUID()) || null;
      const linha = { link, plataforma: lerLink(link).plataforma };
      if (id) linha.id = id;
      const botao = $('button[type=submit]', formNovo);
      botao.disabled = true;
      const ok = await grava('transcricoes', 'inserir', linha);
      botao.disabled = false;
      if (!ok) return;
      recado('Link salvo. Agora é só transcrever e colar o roteiro.');
      estadoTransc.atual = id;
      estadoTransc.busca = '';
      await recarrega('transcricoes');
    });

    /* LISTA */
    const itens = $('[data-itens]', el);
    const pintaLista = () => {
      const busca = semAcento(estadoTransc.busca);
      const filtradas = todas.filter((t) => !busca || [t.titulo, t.roteiro, t.observacoes, t.link].some((c) => semAcento(c).includes(busca)));
      if (!todas.length) { itens.innerHTML = '<li class="vazio">Nenhum vídeo guardado ainda. Cole um link no campo acima.</li>'; return; }
      if (!filtradas.length) { itens.innerHTML = '<li class="vazio">Nada encontrado com essa busca.</li>'; return; }
      itens.innerHTML = filtradas.map((t) => `
        <li><button type="button" class="transc-item${String(t.id) === estadoTransc.atual ? ' ativo' : ''}" data-id="${esc(t.id)}"${String(t.id) === estadoTransc.atual ? ' aria-current="true"' : ''}>
          <span class="transc-item-nome">${esc(nomeTransc(t))}</span>
          <span class="transc-item-info"><span class="pilula sem-ponto plat-${esc(t.plataforma || 'outra')}">${esc(PLATAFORMAS[t.plataforma] || 'Outro site')}</span>
            ${t.roteiro ? '<span class="transc-ok">com roteiro</span>' : '<span class="transc-falta">sem roteiro</span>'}
            <span class="transc-data">${dataBR(String(t.criado_em || '').slice(0, 10))}</span></span>
        </button></li>`).join('');
    };
    pintaLista();
    $('[data-busca]', el).addEventListener('input', (e) => { estadoTransc.busca = e.target.value; pintaLista(); });
    itens.addEventListener('click', (e) => {
      const b = e.target.closest('[data-id]');
      if (!b || b.dataset.id === estadoTransc.atual || !sairSemPerder()) return;
      estadoTransc.atual = b.dataset.id;
      pintaLista();
      pintaDetalhe();
      if (window.matchMedia('(max-width:900px)').matches) $('[data-detalhe]', el).scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    /* DETALHE */
    const detalhe = $('[data-detalhe]', el);
    function pintaDetalhe() {
      estadoTransc.sujo = false;
      const t = todas.find((x) => String(x.id) === estadoTransc.atual);
      if (!t) { detalhe.innerHTML = todas.length ? '' : `<div class="cartao"><p class="nota" style="line-height:1.6">Como funciona:<br>1. Cole o link de um vídeo e clique em "Salvar link".<br>2. Clique em "Transcrever": o TokScript abre aqui dentro, já com o seu vídeo.<br>3. Quando o texto aparecer, copie e clique em "Colar no roteiro".<br>4. Escreva as suas observações e clique em "Salvar".</p></div>`; return; }
      const info = lerLink(t.link);
      detalhe.innerHTML = `
        <div class="cartao transc-cartao">
          <div class="transc-topo">
            <input class="campo transc-titulo" data-campo="titulo" value="${esc(t.titulo || '')}" placeholder="Dê um nome (ex: gancho de unboxing)" aria-label="Nome do vídeo">
            <div class="acoes">
              <button type="button" class="botao principal" data-transcrever title="Abre o TokScript aqui dentro, já com este vídeo">${ic('transcricao')} Transcrever</button>
              <a class="botao" href="${esc(t.link)}" target="_blank" rel="noopener">${ic('externo')} Abrir vídeo</a>
            </div>
          </div>
          <div class="transc-corpo">
            <div class="transc-video">
              ${info.embed
                ? `<iframe src="${esc(info.embed)}" title="Vídeo de referência" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`
                : `<div class="transc-sem-video"><p>Este link não dá para tocar aqui dentro.</p><a class="botao" href="${esc(t.link)}" target="_blank" rel="noopener">${ic('play')} Assistir no site original</a></div>`}
              <p class="nota transc-link"><span class="pilula sem-ponto plat-${esc(t.plataforma || 'outra')}">${esc(PLATAFORMAS[t.plataforma] || 'Outro site')}</span> <a class="link-discreto" href="${esc(t.link)}" target="_blank" rel="noopener">${esc(t.link)}</a></p>
            </div>
            <div class="transc-textos">
              <label>
                <span class="transc-rotulo">Roteiro (transcrição) <button type="button" class="botao mini" data-copiar>${ic('copiar')} Copiar</button></span>
                <textarea class="campo" data-campo="roteiro" placeholder="Cole aqui a transcrição que o TokScript gerou.">${esc(t.roteiro || '')}</textarea>
              </label>
              <label>
                <span class="transc-rotulo">Observações</span>
                <textarea class="campo transc-obs" data-campo="observacoes" placeholder="O que chamou atenção: gancho, ritmo, edição, CTA, o que quero aproveitar...">${esc(t.observacoes || '')}</textarea>
              </label>
              <div class="transc-pe">
                <button type="button" class="botao perigo" data-apaga>${ic('apagar')} Apagar</button>
                <span class="transc-estado" data-estado>${t.atualizado_em ? `Salvo em ${dataBR(String(t.atualizado_em).slice(0, 10))}` : ''}</span>
                <button type="button" class="botao principal" data-salva>Salvar</button>
              </div>
            </div>
          </div>
        </div>`;

      const estado = $('[data-estado]', detalhe);
      $$('[data-campo]', detalhe).forEach((c) => c.addEventListener('input', () => {
        estadoTransc.sujo = true;
        estado.textContent = 'Alterações não salvas';
        estado.classList.add('pendente');
      }));
      /* TRANSCREVER: o TokScript abre numa janela aqui dentro, já com o vídeo.
         Depois de copiar o texto lá, "Colar no roteiro" traz o texto para cá. */
      $('[data-transcrever]', detalhe).addEventListener('click', () => {
        const roteiro = $('[data-campo="roteiro"]', detalhe);
        const d = janela({
          titulo: 'Transcrever com o TokScript',
          corpo: `<div class="tokscript-corpo">
              <p class="nota">1. O TokScript já abre com o seu link. Se ele não começar sozinho, clique no botão ao lado do link ("Scan Video" ou "Download") e espere o texto aparecer.
                2. Copie o texto lá dentro. 3. Clique em <b>Colar no roteiro</b>.</p>
              <iframe src="${esc(linkTokscript(t.link))}" title="TokScript" allow="clipboard-write; clipboard-read"></iframe>
              <details class="tokscript-manual"><summary>O botão de colar não funcionou?</summary>
                <textarea class="campo" placeholder="Cole aqui com Ctrl+V (no celular: segure e escolha Colar)"></textarea></details>
            </div>
            <div class="janela-pe">
              <a class="botao" href="${esc(linkTokscript(t.link))}" target="_blank" rel="noopener" style="margin-right:auto">${ic('externo')} Abrir numa aba</a>
              <button type="button" class="botao" data-fecha>Fechar</button>
              <button type="button" class="botao principal" data-colar>Colar no roteiro</button>
            </div>`
        });
        d.classList.add('tokscript');
        const manual = $('.tokscript-manual textarea', d);
        const poeNoRoteiro = (texto) => {
          texto = String(texto || '').trim();
          if (!texto) return false;
          roteiro.value = roteiro.value.trim() ? `${roteiro.value.trim()}\n\n${texto}` : texto;
          roteiro.dispatchEvent(new Event('input'));
          d.close();
          recado('Roteiro colado. Não esquece de clicar em Salvar.');
          roteiro.focus();
          return true;
        };
        $('[data-colar]', d).addEventListener('click', async () => {
          if (poeNoRoteiro(manual.value)) return;
          try {
            if (poeNoRoteiro(await navigator.clipboard.readText())) return;
            recado('Não achei nenhum texto copiado. Copie a transcrição no TokScript e tente de novo.', true);
          } catch (_) {
            $('.tokscript-manual', d).open = true;
            manual.focus();
            recado('O navegador não deixou ler o que você copiou. Cole no campo que abriu embaixo e clique de novo em "Colar no roteiro".', true);
          }
        });
      });

      $('[data-copiar]', detalhe).addEventListener('click', async (e) => {
        e.preventDefault();
        const texto = $('[data-campo="roteiro"]', detalhe).value;
        if (!texto.trim()) { recado('O roteiro ainda está vazio.', true); return; }
        try { await navigator.clipboard.writeText(texto); recado('Roteiro copiado.'); } catch (_) { recado('Não consegui copiar. Selecione o texto e use Ctrl+C.', true); }
      });
      $('[data-salva]', detalhe).addEventListener('click', async (e) => {
        const valor = (c) => { const v = $(`[data-campo="${c}"]`, detalhe).value.trim(); return v || null; };
        e.currentTarget.disabled = true;
        const ok = await grava('transcricoes', 'alterar', {
          titulo: valor('titulo'), roteiro: valor('roteiro'), observacoes: valor('observacoes'), atualizado_em: new Date().toISOString()
        }, t.id);
        if (!ok) { e.currentTarget.disabled = false; return; }
        estadoTransc.sujo = false;
        recado('Salvo.');
        recarrega('transcricoes');
      });
      $('[data-apaga]', detalhe).addEventListener('click', async () => {
        if (!confirm(`Apagar "${nomeTransc(t)}"? O roteiro e as observações somem junto. Isso não pode ser desfeito.`)) return;
        if (await grava('transcricoes', 'apagar', null, t.id)) {
          estadoTransc.sujo = false;
          estadoTransc.atual = null;
          recado('Apagado.');
          recarrega('transcricoes');
        }
      });
    }
    pintaDetalhe();
  }

  /* se tiver texto não salvo, pergunta antes de trocar de vídeo */
  function sairSemPerder() {
    if (!estadoTransc.sujo) return true;
    if (!confirm('Você mudou o roteiro ou as observações e ainda não salvou. Sair mesmo assim?')) return false;
    estadoTransc.sujo = false;
    return true;
  }

  /* =========================================================
     6. NAVEGAÇÃO ENTRE AS ABAS
     ========================================================= */
  const ABAS = {
    portfolio: { titulo: 'Portfólio', desenha: desenhaPortfolio },
    marcas: { titulo: 'Marcas', desenha: desenhaMarcas },
    cupons: { titulo: 'Cupons e links', desenha: desenhaCupons },
    artistico: { titulo: 'Portfólio artístico', desenha: desenhaArtistico },
    sites: { titulo: 'Sites de campanhas', desenha: desenhaSites },
    pagamentos: { titulo: 'Pagamentos', desenha: desenhaPagamentos },
    calendario: { titulo: 'Calendário', desenha: desenhaCalendario },
    campanhas: { titulo: 'Campanhas', desenha: desenhaCampanhas },
    checklist: { titulo: 'Checklist portfólio', desenha: desenhaChecklist },
    transcricoes: { titulo: 'Transcrições', desenha: desenhaTranscricoes }
  };
  let dadosProntos = false;
  const abaAtual = () => { const h = location.hash.replace('#', '').split('/')[0]; return ABAS[h] ? h : 'portfolio'; };

  /* desenha a aba aberta; se der algum erro inesperado, mostra um aviso só naquela aba */
  function desenha() {
    const aba = abaAtual();
    Object.keys(ABAS).forEach((k) => { $('#aba-' + k).hidden = k !== aba; });
    $$('.menu-item').forEach((a) => { const ativa = a.dataset.aba === aba; a.classList.toggle('ativo', ativa); if (ativa) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('#titulo-aba').textContent = ABAS[aba].titulo;
    document.title = `${ABAS[aba].titulo} | Painel da Wal`;
    if (!dadosProntos) { $('#aba-' + aba).innerHTML = '<p class="vazio">Carregando seus dados...</p>'; return; }
    try { ABAS[aba].desenha(); } catch (erro) {
      console.error(erro);
      $('#aba-' + aba).innerHTML = '<p class="vazio">Esta parte não conseguiu abrir agora. As outras abas continuam funcionando. Recarregue a página para tentar de novo.</p>';
    }
  }
  window.addEventListener('hashchange', () => { fechaMenu(); desenha(); });

  /* menu de gaveta no celular */
  const menu = $('#menu'), veu = $('#veu'), abre = $('#abre-menu');
  function fechaMenu() { menu.classList.remove('aberto'); veu.hidden = true; abre.setAttribute('aria-expanded', 'false'); }
  abre.addEventListener('click', () => { menu.classList.add('aberto'); veu.hidden = false; abre.setAttribute('aria-expanded', 'true'); });
  veu.addEventListener('click', fechaMenu);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechaMenu(); });

  $('#menu-email').textContent = (sessao.user && sessao.user.email) || '';
  $('#menu-email').title = $('#menu-email').textContent;
  $('#sair').addEventListener('click', async () => { try { await banco.auth.signOut(); } catch (_) {} location.replace(LOGIN); });

  /* abre já com a aba certa e depois busca os dados */
  desenha();
  await Promise.all(Object.values(CARREGA).map((f) => f()));
  dadosProntos = true;
  desenha();
})();
