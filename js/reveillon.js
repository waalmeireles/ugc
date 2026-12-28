/* =====================================================================
   DECORAÇÃO DE RÉVEILLON (temporária)
   - Fica no ar até o fim do dia 03/01/2027 e depois some sozinha.
   - Não mexe em nada do site: só coloca enfeites por cima (festão dourado com a
     contagem regressiva para 2027, confete e serpentina caindo, cartola no nome,
     selo "Agenda 2027 aberta") e uma faixa do brinde antes do rodapé.
   - A contagem é pelo horário de Brasília. À meia-noite vira "Feliz 2027!" com fogos.
   - Para tirar antes: apagar a linha <script src="js/reveillon.js" ...> da página.
   - Para testar fora da data: abrir a página com ?reveillon=1. Para esconder: ?reveillon=0.
     Para ver como fica depois da meia-noite: ?reveillon=virou.
   Configuração pela própria linha do <script>:
     data-z          camada do confete (abaixo do cabeçalho do site)
     data-cabecalho  seletor do cabeçalho, onde o festão e a contagem ficam pendurados
     data-rodape     seletor do rodapé, antes do qual entra a faixa do brinde
     data-fonte      fonte da frase "Feliz 2027!"
     data-cores      cores do site trocadas pelas de réveillon (branco, dourado, champanhe)
     data-logo       seletor do nome (ou foto) que ganha a cartola
     data-chapeu     (opcional) posição e tamanho da cartola, ex: left:-20px;top:-30px;width:80px
     data-selo       seletor do elemento depois do qual entra o selo "Agenda 2027 aberta"
     data-selo-link  para onde o selo leva (ex: #contato ou o link do WhatsApp)
     data-respiro    (opcional) elemento que desce um pouco para a contagem não ficar por cima dele
   ===================================================================== */
(function () {
  'use strict';
  var script = document.currentScript;
  var FIM = new Date(2027, 0, 4, 0, 0, 0);              /* meia-noite do dia 04/01: acabou a festa */
  var VIRADA = Date.UTC(2027, 0, 1, 3, 0, 0);           /* 00:00 de 01/01/2027 em Brasília (UTC-3) */
  var pedido = new URLSearchParams(location.search).get('reveillon');
  if (pedido === '0') return;
  if (!pedido && new Date() >= FIM) return;
  var forcaVirada = pedido === 'virou';

  var d = (script && script.dataset) || {};
  var Z = parseInt(d.z, 10) || 15;
  var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var agora = function () { return forcaVirada ? VIRADA + 1000 : Date.now(); };
  var ingles = function () { return /^en/i.test(document.documentElement.lang || ''); };

  /* ---------- cores ---------- */
  var OURO = '#d4a93c', OURO_ESC = '#a67c1f', OURO_CLARO = '#f3d98b', CHAMPANHE = '#f1e2b8',
      PRATA = '#c9ccd3', BRANCO = '#ffffff', NOITE = '#2a2438', NOITE_ESC = '#1c1828', ROSE = '#e7b9a4';

  /* ---------- desenhos (SVG) ---------- */
  function cartola() {
    return '<svg viewBox="0 0 64 50" aria-hidden="true">' +
      '<ellipse cx="32" cy="42" rx="30" ry="7" fill="#1d1a22"/>' +
      '<path d="M14 41 L17 8 Q32 3 47 8 L50 41 Q32 46 14 41 Z" fill="#26222c"/>' +
      '<path d="M17 8 Q32 3 47 8 Q32 12 17 8 Z" fill="#3a3442"/>' +
      '<path d="M15.6 30 Q32 35 48.4 30 L48.9 36 Q32 41 15.1 36 Z" fill="' + OURO + '"/>' +
      '<path d="M20 12 L21 26" stroke="#4a4354" stroke-width="2.4" stroke-linecap="round"/>' +
      '<g fill="' + OURO_CLARO + '"><path d="M53 4 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z"/>' +
      '<path d="M8 14 l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1z"/></g></svg>';
  }

  function taca(espelho) {
    return '<svg viewBox="0 0 60 120" aria-hidden="true"' + (espelho ? ' style="transform:scaleX(-1)"' : '') + '>' +
      '<path d="M14 6 H46 Q48 40 30 52 Q12 40 14 6 Z" fill="rgba(255,255,255,.22)" stroke="' + BRANCO + '" stroke-width="2.4"/>' +
      '<path d="M16 18 H44 Q44 40 30 49 Q16 40 16 18 Z" fill="' + OURO + '"/>' +
      '<path d="M16 18 H44" stroke="' + OURO_CLARO + '" stroke-width="3"/>' +
      '<g fill="' + OURO_CLARO + '" class="rv-bolhas"><circle cx="24" cy="38" r="1.8"/><circle cx="33" cy="30" r="1.5"/><circle cx="28" cy="25" r="1.2"/><circle cx="36" cy="40" r="1.4"/></g>' +
      '<path d="M30 52 V100" stroke="' + BRANCO + '" stroke-width="3"/>' +
      '<ellipse cx="30" cy="104" rx="16" ry="4.5" fill="rgba(255,255,255,.3)" stroke="' + BRANCO + '" stroke-width="2.4"/>' +
      '<path d="M19 10 Q18 30 24 42" stroke="rgba(255,255,255,.7)" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
  }

  function garrafa() {
    return '<svg viewBox="0 0 70 150" aria-hidden="true">' +
      '<g class="rv-rolha"><rect x="29" y="2" width="12" height="13" rx="3" fill="#c9a06a"/>' +
      '<path d="M31 6 h8 M31 10 h8" stroke="#a37c4b" stroke-width="1.2"/></g>' +
      '<g class="rv-espuma" fill="' + CHAMPANHE + '"><circle cx="26" cy="12" r="3"/><circle cx="44" cy="10" r="2.6"/><circle cx="35" cy="6" r="2.2"/><circle cx="20" cy="6" r="1.8"/><circle cx="50" cy="4" r="1.6"/></g>' +
      '<path d="M28 18 H42 V40 Q56 52 56 72 V140 Q56 146 50 146 H20 Q14 146 14 140 V72 Q14 52 28 40 Z" fill="#1f4a3a"/>' +
      '<path d="M27 16 H43 V36 Q36 40 27 36 Z" fill="' + OURO + '"/>' +
      '<rect x="18" y="78" width="34" height="38" rx="4" fill="' + CHAMPANHE + '"/>' +
      '<rect x="18" y="78" width="34" height="8" fill="' + OURO + '"/>' +
      '<text x="35" y="104" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-weight="700" fill="' + OURO_ESC + '">2027</text>' +
      '<path d="M20 60 Q19 100 22 132" stroke="rgba(255,255,255,.35)" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  }

  function balao(letra, cor) {
    return '<svg viewBox="0 0 50 92" aria-hidden="true">' +
      '<path d="M25 64 Q20 76 27 84 Q32 90 26 92" stroke="rgba(255,255,255,.7)" stroke-width="1.3" fill="none"/>' +
      '<ellipse cx="25" cy="32" rx="22" ry="27" fill="' + cor + '"/>' +
      '<path d="M21 58 L29 58 L25 64 Z" fill="' + cor + '"/>' +
      '<ellipse cx="17" cy="20" rx="5" ry="8" fill="rgba(255,255,255,.45)" transform="rotate(20 17 20)"/>' +
      '<text x="25" y="42" text-anchor="middle" font-family="Georgia,serif" font-size="27" font-weight="700" fill="' + NOITE + '">' + letra + '</text></svg>';
  }

  /* explosão de fogos: raios saindo do centro */
  function fogo(cor) {
    var raios = '';
    for (var i = 0; i < 12; i++) {
      var a = Math.PI * 2 / 12 * i, x1 = 50 + Math.cos(a) * 14, y1 = 50 + Math.sin(a) * 14,
          x2 = 50 + Math.cos(a) * 44, y2 = 50 + Math.sin(a) * 44;
      raios += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>' +
        '<circle cx="' + x2.toFixed(1) + '" cy="' + y2.toFixed(1) + '" r="2.6"/>';
    }
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="' + cor + '" fill="' + cor + '" stroke-width="2.6" stroke-linecap="round">' + raios + '</g></svg>';
  }

  /* ---------- estilos ---------- */
  var css = '' +
    (d.cores ? ':root{' + d.cores + '}' : '') +
    /* festão dourado pendurado embaixo do cabeçalho */
    '.rv-festao{position:absolute;left:0;right:0;top:100%;height:30px;pointer-events:none;overflow:visible;z-index:1}' +
    '.rv-festao svg{display:block;height:30px;overflow:visible}' +
    '.rv-festao .brilho{animation:rv-brilha 2.6s ease-in-out infinite}' +
    '@keyframes rv-brilha{0%,100%{opacity:1}50%{opacity:.35}}' +
    /* contagem regressiva pendurada no meio do festão */
    '.rv-contagem{position:absolute;left:50%;top:calc(100% + 16px);transform:translateX(-50%);z-index:2;pointer-events:none;' +
      'display:flex;align-items:center;gap:.5em;white-space:nowrap;padding:.42em 1.1em;border-radius:999px;' +
      'background:linear-gradient(135deg,' + NOITE + ',' + NOITE_ESC + ');color:' + CHAMPANHE + ';border:1.5px solid ' + OURO + ';' +
      'font-size:clamp(.7rem,1.6vw,.86rem);letter-spacing:.02em;box-shadow:0 10px 24px -12px rgba(0,0,0,.6)}' +
    '.rv-contagem::before,.rv-contagem::after{content:"";position:absolute;bottom:100%;width:1.5px;height:16px;background:' + OURO + '}' +
    '.rv-contagem::before{left:22%}.rv-contagem::after{right:22%}' +
    '.rv-contagem b{font-variant-numeric:tabular-nums;color:' + OURO_CLARO + ';font-size:1.12em}' +
    '.rv-contagem .rv-ano{font-family:' + (d.fonte || 'inherit') + ';color:' + OURO_CLARO + ';font-size:1.3em;line-height:1}' +
    '.rv-contagem.virou{background:linear-gradient(135deg,' + OURO_ESC + ',' + OURO + ');color:' + NOITE + ';border-color:' + OURO_CLARO + '}' +
    '.rv-contagem.virou .rv-ano{color:' + NOITE + '}' +
    /* cartola no nome */
    '.rv-cartola{position:absolute;left:-.5em;top:-.78em;width:1.3em;transform:rotate(-18deg);pointer-events:none;z-index:2}' +
    '.rv-cartola svg{display:block;width:100%}' +
    /* selo Agenda 2027 aberta */
    '.rv-selo{display:inline-flex;align-items:center;gap:.5em;width:fit-content;margin-top:12px;padding:.5em 1.15em;border-radius:999px;' +
      'text-decoration:none;font-weight:600;font-size:.9rem;color:' + NOITE + ';border:1.5px solid ' + OURO_ESC + ';' +
      'background:linear-gradient(110deg,' + OURO_CLARO + ' 0%,' + CHAMPANHE + ' 40%,' + BRANCO + ' 50%,' + CHAMPANHE + ' 60%,' + OURO_CLARO + ' 100%);' +
      'background-size:250% 100%;box-shadow:0 10px 22px -14px rgba(120,90,20,.8);animation:rv-reluz 4s linear infinite}' +
    '.rv-selo:hover,.rv-selo:focus-visible{transform:translateY(-2px)}' +
    '.rv-selo .rv-estrela{color:' + OURO_ESC + '}' +
    '@keyframes rv-reluz{from{background-position:100% 0}to{background-position:-150% 0}}' +
    '.rv-selo-linha{display:block}.rv-selo{white-space:nowrap}' +
    /* confete */
    '.rv-confete{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:' + Z + '}' +
    /* fogos da meia-noite pela tela */
    '.rv-fogos-tela{position:fixed;inset:0;pointer-events:none;z-index:' + (Z + 1) + ';overflow:hidden}' +
    '.rv-fogo{position:absolute;width:clamp(90px,16vw,180px);transform:translate(-50%,-50%) scale(.1);opacity:0}' +
    '.rv-fogo svg{display:block;width:100%}' +
    '.rv-fogo.estoura{animation:rv-estoura 1.6s ease-out forwards}' +
    '@keyframes rv-estoura{0%{transform:translate(-50%,-50%) scale(.1);opacity:1}70%{opacity:1}100%{transform:translate(-50%,-50%) scale(1);opacity:0}}' +
    /* faixa do brinde antes do rodapé */
    '.rv-cena{position:relative;overflow:hidden;padding:34px 12px 0;text-align:center;color:' + CHAMPANHE + ';' +
      'background:radial-gradient(ellipse at 50% 120%,#3a3150 0%,' + NOITE + ' 55%,' + NOITE_ESC + ' 100%)}' +
    '.rv-ceu{position:absolute;inset:0;pointer-events:none}' +
    '.rv-ceu i{position:absolute;width:3px;height:3px;border-radius:50%;background:' + BRANCO + ';opacity:.7;animation:rv-brilha 3s ease-in-out infinite}' +
    '.rv-ceu .rv-fogo{opacity:1;transform:translate(-50%,-50%) scale(.1);animation:rv-estoura 2.8s ease-out infinite}' +
    '.rv-frase{position:relative;margin:0 auto 4px;font-family:' + (d.fonte || 'inherit') + ';font-size:clamp(1.7rem,4vw,2.6rem);line-height:1.1;color:' + OURO_CLARO + ';text-shadow:0 2px 12px rgba(212,169,60,.45)}' +
    '.rv-sub{position:relative;margin:0 auto 10px;font-size:.95rem;opacity:.9;max-width:36ch}' +
    '.rv-palco{position:relative;display:flex;align-items:flex-end;justify-content:center;gap:clamp(8px,2.4vw,30px);max-width:900px;margin:0 auto;padding:0 8px}' +
    '.rv-palco > *{flex:none;position:relative}' +
    '.rv-palco svg{display:block;width:100%;height:auto;overflow:visible}' +
    '.rv-g{width:clamp(44px,6vw,70px)}.rv-t{width:clamp(40px,5.4vw,62px)}.rv-b{width:clamp(30px,4vw,48px);align-self:flex-start}' +
    '.rv-brinde{display:flex;align-items:flex-end;gap:clamp(4px,1vw,10px)}' +
    '.rv-brinde .rv-t:first-child svg{transform-origin:50% 100%;animation:rv-brinda-e 2.4s ease-in-out infinite}' +
    '.rv-brinde .rv-t:last-child svg{transform-origin:50% 100%;animation:rv-brinda-d 2.4s ease-in-out infinite}' +
    '@keyframes rv-brinda-e{0%,100%{transform:rotate(0)}45%,55%{transform:rotate(9deg)}}' +
    '@keyframes rv-brinda-d{0%,100%{transform:scaleX(-1) rotate(0)}45%,55%{transform:scaleX(-1) rotate(9deg)}}' +
    '.rv-palco .rv-rolha{animation:rv-pula-rolha 3.2s ease-in infinite}' +
    '.rv-palco .rv-espuma{opacity:0;animation:rv-espirra 3.2s ease-out infinite}' +
    '@keyframes rv-pula-rolha{0%,55%{transform:translate(0,0) rotate(0)}75%{transform:translate(10px,-46px) rotate(140deg);opacity:1}76%,100%{opacity:0;transform:translate(10px,-46px)}}' +
    '@keyframes rv-espirra{0%,56%{opacity:0;transform:translateY(0)}64%{opacity:1}100%{opacity:0;transform:translateY(-22px)}}' +
    '.rv-palco .rv-b svg{transform-origin:50% 100%;animation:rv-flutua 3.6s ease-in-out infinite}' +
    '.rv-palco .rv-b:nth-child(2n) svg{animation-delay:-1.2s}.rv-palco .rv-b:nth-child(3n) svg{animation-delay:-2.1s}' +
    '@keyframes rv-flutua{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-8px) rotate(3deg)}}' +
    '.rv-chao{position:relative;height:16px;margin:4px -12px 0;background:linear-gradient(90deg,' + OURO_ESC + ',' + OURO_CLARO + ',' + OURO_ESC + ')}' +
    '@media (max-width:600px){.rv-so-pc{display:none}.rv-contagem{gap:.35em;padding:.38em .85em}.rv-contagem .rv-rotulo{display:none}}' +
    '@media (prefers-reduced-motion:reduce){.rv-festao .brilho,.rv-palco svg,.rv-palco g,.rv-selo,.rv-ceu i,.rv-ceu .rv-fogo{animation:none!important}.rv-ceu .rv-fogo{transform:translate(-50%,-50%) scale(.8);opacity:.5}.rv-palco .rv-espuma{opacity:1}}';
  var estilo = document.createElement('style');
  estilo.id = 'reveillon-estilos';
  estilo.textContent = css;
  document.head.appendChild(estilo);

  function pronto(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  pronto(function () {
    var body = document.body;

    /* ---------- festão dourado + contagem regressiva embaixo do cabeçalho ---------- */
    var cab = d.cabecalho && document.querySelector(d.cabecalho);
    var contagem = null;
    if (cab) {
      if (getComputedStyle(cab).position === 'static') cab.style.position = 'relative';
      var festao = document.createElement('div');
      festao.className = 'rv-festao';
      festao.setAttribute('aria-hidden', 'true');
      cab.appendChild(festao);
      var CORES = [OURO, PRATA, CHAMPANHE, OURO_CLARO, ROSE];
      var desenhaFestao = function () {
        var w = Math.max(320, festao.clientWidth || window.innerWidth), passo = 40, n = Math.ceil(w / passo) + 1, fio = 'M0 3', enfeites = '';
        for (var i = 0; i < n; i++) {
          var x0 = i * passo, xm = x0 + passo / 2, x1 = x0 + passo;
          fio += ' Q' + xm + ' 14 ' + x1 + ' 3';
          var cor = CORES[i % CORES.length], atraso = ((i % 6) * 0.4).toFixed(1);
          enfeites += i % 2
            ? '<path class="brilho" style="animation-delay:' + atraso + 's" d="M' + xm + ' 11 l2.2 5.2 5.2 2.2 -5.2 2.2 -2.2 5.2 -2.2 -5.2 -5.2 -2.2 5.2 -2.2z" fill="' + cor + '"/>'
            : '<g class="brilho" style="animation-delay:' + atraso + 's"><line x1="' + xm + '" y1="9" x2="' + xm + '" y2="13" stroke="' + OURO_ESC + '" stroke-width="1.2"/>' +
              '<circle cx="' + xm + '" cy="18" r="5" fill="' + cor + '"/><circle cx="' + (xm - 1.6) + '" cy="16.4" r="1.4" fill="#fff" opacity=".8"/></g>';
        }
        festao.innerHTML = '<svg viewBox="0 0 ' + w + ' 30" preserveAspectRatio="none" style="width:' + w + 'px">' +
          '<path d="' + fio + '" stroke="' + OURO + '" stroke-width="2.2" fill="none" stroke-dasharray="1 3" stroke-linecap="round"/>' +
          '<path d="' + fio + '" stroke="' + OURO_ESC + '" stroke-width="1" fill="none"/>' + enfeites + '</svg>';
      };
      desenhaFestao();
      var tFestao;
      window.addEventListener('resize', function () { clearTimeout(tFestao); tFestao = setTimeout(desenhaFestao, 200); });

      contagem = document.createElement('div');
      contagem.className = 'rv-contagem';
      contagem.setAttribute('role', 'timer');
      cab.appendChild(contagem);
    }

    var doisDig = function (n) { return (n < 10 ? '0' : '') + n; };
    var jaVirou = false, contava = false; /* fogos só na virada ao vivo; quem chega depois ganha os fogos lá embaixo */
    function atualizaContagem() {
      if (!contagem) return;
      var falta = VIRADA - agora(), en = ingles();
      if (falta <= 0) {
        if (!contagem.classList.contains('virou')) {
          contagem.classList.add('virou');
          contagem.innerHTML = '<span class="rv-ano">' + (en ? 'Happy 2027!' : 'Feliz 2027!') + '</span><span aria-hidden="true">✦</span>';
          contagem.setAttribute('aria-label', en ? 'Happy 2027!' : 'Feliz 2027!');
          if (contava && !jaVirou) { jaVirou = true; soltaFogos(); }
        }
        contagem.dataset.idioma = en ? 'en' : 'pt';
        return;
      }
      contava = true;
      var s = Math.floor(falta / 1000), dias = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600),
          m = Math.floor(s % 3600 / 60), seg = s % 60;
      contagem.innerHTML =
        '<span class="rv-rotulo">' + (en ? 'countdown to' : 'faltam') + '</span>' +
        (en ? '<span class="rv-ano">2027</span>' : '') +
        (dias ? '<span><b>' + dias + '</b>d</span>' : '') +
        '<span><b>' + doisDig(h) + '</b>h</span><span><b>' + doisDig(m) + '</b>m</span><span><b>' + doisDig(seg) + '</b>s</span>' +
        (en ? '' : '<span class="rv-rotulo">para</span><span class="rv-ano">2027</span>') +
        '<span aria-hidden="true">✦</span>';
      contagem.setAttribute('aria-label', en ? 'Countdown to 2027' : 'Contagem regressiva para 2027');
    }

    /* ---------- cartola no nome ---------- */
    var logo = d.logo && document.querySelector(d.logo);
    if (logo) {
      if (getComputedStyle(logo).position === 'static') logo.style.position = 'relative';
      var c = document.createElement('span');
      c.className = 'rv-cartola';
      if (d.chapeu) c.style.cssText = d.chapeu;
      c.setAttribute('aria-hidden', 'true');
      c.innerHTML = cartola();
      logo.appendChild(c);
    }

    /* ---------- selo "Agenda 2027 aberta" ---------- */
    var antes = d.selo && document.querySelector(d.selo);
    if (antes && antes.parentNode) {
      var linha = document.createElement('span');
      linha.className = 'rv-selo-linha';
      var externo = /^https?:/.test(d.seloLink || '');
      linha.innerHTML = '<a class="rv-selo" href="' + (d.seloLink || '#contato') + '"' + (externo ? ' target="_blank" rel="noopener"' : '') + '>' +
        '<span class="rv-estrela" aria-hidden="true">✦</span><span>Agenda 2027 aberta</span></a>';
      /* se o lugar for uma grade (como a capa do biosite no celular), o selo ocupa a linha toda */
      var estiloAntes = getComputedStyle(antes);
      linha.style.gridColumn = '1 / -1';
      if (estiloAntes.justifySelf === 'center') linha.style.textAlign = 'center';
      antes.parentNode.insertBefore(linha, antes.nextSibling);
    }

    /* ---------- respiro embaixo da contagem (quando o cabeçalho não é fixo e a contagem cobriria o começo) ---------- */
    var respiro = d.respiro && document.querySelector(d.respiro);
    if (respiro) respiro.style.marginTop = (parseFloat(getComputedStyle(respiro).marginTop) || 0) + 34 + 'px';

    /* ---------- faixa do brinde antes do rodapé ---------- */
    var rodape = d.rodape && document.querySelector(d.rodape);
    var cena = document.createElement('section');
    cena.className = 'rv-cena';
    cena.setAttribute('aria-label', 'Feliz Ano Novo');
    var ceu = '';
    for (var k = 0; k < 26; k++) {
      ceu += '<i style="left:' + ((k * 37) % 100) + '%;top:' + ((k * 53) % 70) + '%;animation-delay:' + ((k % 7) * 0.4).toFixed(1) + 's"></i>';
    }
    [[12, 26, OURO_CLARO, 0], [86, 22, ROSE, 1.1], [30, 14, PRATA, 1.9], [70, 34, CHAMPANHE, .6]].forEach(function (f) {
      ceu += '<span class="rv-fogo" style="left:' + f[0] + '%;top:' + f[1] + '%;animation-delay:' + f[3] + 's">' + fogo(f[2]) + '</span>';
    });
    cena.innerHTML =
      '<div class="rv-ceu" aria-hidden="true">' + ceu + '</div>' +
      '<p class="rv-frase">Feliz 2027!</p>' +
      '<p class="rv-sub">Que o novo ano venha cheio de bons conteúdos ✦</p>' +
      '<div class="rv-palco" aria-hidden="true">' +
        '<div class="rv-b rv-so-pc">' + balao('2', OURO_CLARO) + '</div>' +
        '<div class="rv-b rv-so-pc">' + balao('0', CHAMPANHE) + '</div>' +
        '<div class="rv-g">' + garrafa() + '</div>' +
        '<div class="rv-brinde"><div class="rv-t">' + taca(false) + '</div><div class="rv-t">' + taca(true) + '</div></div>' +
        '<div class="rv-b">' + balao('2', OURO) + '</div>' +
        '<div class="rv-b">' + balao('7', ROSE) + '</div>' +
      '</div><div class="rv-chao" aria-hidden="true"></div>';
    if (rodape && rodape.parentNode) rodape.parentNode.insertBefore(cena, rodape);
    else body.appendChild(cena);

    /* ---------- fogos pela tela (na virada, e em quem abrir o site no dia 1º) ---------- */
    function soltaFogos() {
      if (calmo) return;
      var tela = document.createElement('div');
      tela.className = 'rv-fogos-tela';
      tela.setAttribute('aria-hidden', 'true');
      body.appendChild(tela);
      var cores = [OURO_CLARO, ROSE, PRATA, CHAMPANHE, OURO];
      for (var i = 0; i < 9; i++) {
        (function (i) {
          setTimeout(function () {
            var f = document.createElement('span');
            f.className = 'rv-fogo';
            f.style.left = (12 + Math.random() * 76) + '%';
            f.style.top = (14 + Math.random() * 42) + '%';
            f.innerHTML = fogo(cores[i % cores.length]);
            tela.appendChild(f);
            void f.offsetWidth; f.classList.add('estoura');
          }, i * 450);
        })(i);
      }
      setTimeout(function () { tela.remove(); }, 9 * 450 + 2000);
    }

    atualizaContagem();
    setInterval(atualizaContagem, 1000);
    /* trocou o idioma: refaz o texto da contagem na hora */
    new MutationObserver(function () { if (contagem) { contagem.classList.remove('virou'); atualizaContagem(); } })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    if (calmo) return; /* quem pede menos movimento fica só com os enfeites parados */

    /* ---------- confete e serpentina caindo ---------- */
    var tela = document.createElement('canvas');
    tela.className = 'rv-confete';
    tela.setAttribute('aria-hidden', 'true');
    body.appendChild(tela);
    var ctx = tela.getContext('2d'), pecas = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var CORES_CONF = [OURO, OURO_CLARO, CHAMPANHE, PRATA, BRANCO, ROSE];
    function ajusta() {
      W = window.innerWidth; H = window.innerHeight;
      tela.width = W * dpr; tela.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var quantos = Math.round(Math.min(70, Math.max(24, W * H / 24000)));
      while (pecas.length < quantos) pecas.push(novaPeca(true));
      pecas.length = quantos;
    }
    function novaPeca(qualquerAltura) {
      return { x: Math.random() * W, y: qualquerAltura ? Math.random() * H : -14, v: 0.45 + Math.random() * 0.9,
        fase: Math.random() * 6.28, giro: (Math.random() - .5) * 0.06, ang: Math.random() * 6.28,
        w: 5 + Math.random() * 5, h: 3 + Math.random() * 3, cor: CORES_CONF[Math.floor(Math.random() * CORES_CONF.length)],
        serpentina: Math.random() < 0.14 };
    }
    ajusta();
    window.addEventListener('resize', ajusta);
    function cai() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pecas.length; i++) {
        var p = pecas[i];
        p.y += p.v; p.fase += 0.03; p.ang += p.giro; p.x += Math.sin(p.fase * 0.5) * 0.45;
        if (p.y > H + 20) { pecas[i] = novaPeca(false); continue; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
        if (p.serpentina) { /* fitinha enroladinha */
          ctx.beginPath(); ctx.moveTo(-14, 0);
          for (var t = -14; t <= 14; t += 3.5) ctx.lineTo(t, Math.sin(t * 0.5 + p.fase * 2) * 3.2);
          ctx.strokeStyle = p.cor; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.stroke();
        } else { /* papelzinho girando no ar */
          ctx.scale(1, Math.cos(p.fase * 2));
          ctx.fillStyle = p.cor; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          if (p.cor === BRANCO) { ctx.lineWidth = .6; ctx.strokeStyle = 'rgba(150,130,90,.5)'; ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h); }
        }
        ctx.restore();
      }
      requestAnimationFrame(cai);
    }
    requestAnimationFrame(cai);

    /* quem abrir o site no dia 1º (ou testar com ?reveillon=virou) também vê os fogos */
    if (agora() >= VIRADA && agora() < VIRADA + 86400000) setTimeout(soltaFogos, 1200);
  });
})();
