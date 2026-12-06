/* =====================================================================
   DECORAÇÃO DE NATAL (temporária)
   - Fica no ar até o fim do dia 25/12/2026 e depois some sozinha.
   - Não mexe em nada do site: só coloca enfeites por cima (neve, pisca-pisca,
     Papai Noel no trenó, duende espiando) e uma faixa de Natal antes do rodapé.
   - Para tirar antes: apagar a linha <script src="js/natal.js" ...> da página.
   - Para testar depois do Natal: abrir a página com ?natal=1. Para esconder: ?natal=0.
   Configuração pela própria linha do <script>:
     data-z         camada da neve (abaixo do cabeçalho do site)
     data-cabecalho seletor do cabeçalho, onde o pisca-pisca fica pendurado
     data-rodape    seletor do rodapé, antes do qual entra a faixa de Natal
     data-fonte     fonte da frase "Feliz Natal"
     data-cores     cores do site trocadas pelas de Natal (ex: --rosa:#c0392b;--verde:#1f5c3d)
     data-logo      seletor do nome no topo, que ganha um gorro de Papai Noel
     data-gorro     (opcional) posição e tamanho do gorro, ex: left:-20px;top:-30px;width:80px
     data-presentes seletor das seções que ganham uma caixinha de presente num cantinho
   ===================================================================== */
(function () {
  'use strict';
  var script = document.currentScript;
  var FIM = new Date(2026, 11, 26, 0, 0, 0); /* meia-noite do dia 26: acabou o Natal */
  var pedido = new URLSearchParams(location.search).get('natal');
  if (pedido === '0') return;
  if (pedido !== '1' && new Date() >= FIM) return;

  var d = (script && script.dataset) || {};
  var Z = parseInt(d.z, 10) || 15;
  var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- cores ---------- */
  var VERDE = '#2f6b45', VERDE_ESC = '#24543a', VERMELHO = '#c0392b', VERMELHO_ESC = '#9b2c22',
      DOURADO = '#e0b44c', PELE = '#f3c9a5', MARROM = '#7a4e2d', BRANCO = '#ffffff';

  function estrela(cx, cy, R, r) {
    var p = [];
    for (var i = 0; i < 10; i++) {
      var a = Math.PI / 5 * i - Math.PI / 2, raio = i % 2 ? r : R;
      p.push((cx + Math.cos(a) * raio).toFixed(1) + ',' + (cy + Math.sin(a) * raio).toFixed(1));
    }
    return '<polygon points="' + p.join(' ') + '" fill="' + DOURADO + '"/>';
  }

  /* ---------- desenhos (SVG) ---------- */
  function pinheiro() {
    return '<svg viewBox="0 0 100 150" aria-hidden="true">' +
      '<rect x="43" y="128" width="14" height="18" rx="2" fill="' + MARROM + '"/>' +
      '<path d="M50 14 L78 58 H64 L88 96 H70 L96 132 H4 L30 96 H12 L36 58 H22 Z" fill="' + VERDE + '"/>' +
      '<path d="M50 14 L36 58 H22 Z M30 96 H12 L36 58 Z M4 132 L30 96 L50 132 Z" fill="' + VERDE_ESC + '" opacity=".55"/>' +
      '<g fill="none" stroke="' + BRANCO + '" stroke-width="4.5" stroke-linecap="round">' +
        '<path d="M24 58 Q37 64 50 58 Q63 64 76 58"/><path d="M14 96 Q32 103 50 96 Q68 103 86 96"/><path d="M6 132 Q28 139 50 132 Q72 139 94 132"/></g>' +
      '<g><circle cx="42" cy="48" r="4" fill="' + VERMELHO + '"/><circle cx="60" cy="70" r="4.5" fill="' + DOURADO + '"/>' +
        '<circle cx="36" cy="82" r="4.5" fill="#4a7fc1"/><circle cx="66" cy="112" r="5" fill="' + VERMELHO + '"/>' +
        '<circle cx="44" cy="116" r="4.5" fill="' + DOURADO + '"/><circle cx="24" cy="122" r="4" fill="#4a7fc1"/>' +
        '<circle cx="78" cy="124" r="4" fill="' + DOURADO + '"/></g>' +
      estrela(50, 13, 11, 4.6) + '</svg>';
  }

  function ursinho() {
    var pelo = '#a8743f', claro = '#e3bd8e', esc = '#3a2414';
    return '<svg viewBox="0 0 100 118" aria-hidden="true">' +
      '<ellipse cx="50" cy="92" rx="27" ry="23" fill="' + pelo + '"/><ellipse cx="50" cy="96" rx="15" ry="13" fill="' + claro + '"/>' +
      '<ellipse cx="22" cy="86" rx="9" ry="14" transform="rotate(25 22 86)" fill="' + pelo + '"/>' +
      '<ellipse cx="78" cy="86" rx="9" ry="14" transform="rotate(-25 78 86)" fill="' + pelo + '"/>' +
      '<ellipse cx="33" cy="111" rx="12" ry="7" fill="' + pelo + '"/><ellipse cx="67" cy="111" rx="12" ry="7" fill="' + pelo + '"/>' +
      '<circle cx="33" cy="111" r="4" fill="' + claro + '"/><circle cx="67" cy="111" r="4" fill="' + claro + '"/>' +
      '<circle cx="27" cy="30" r="11" fill="' + pelo + '"/><circle cx="27" cy="30" r="5.5" fill="' + claro + '"/>' +
      '<circle cx="73" cy="30" r="11" fill="' + pelo + '"/><circle cx="73" cy="30" r="5.5" fill="' + claro + '"/>' +
      '<circle cx="50" cy="48" r="26" fill="' + pelo + '"/>' +
      '<ellipse cx="50" cy="58" rx="12" ry="9" fill="' + claro + '"/><ellipse cx="50" cy="53" rx="4.6" ry="3.3" fill="' + esc + '"/>' +
      '<path d="M50 56 v4 M45 61 q5 4 10 0" stroke="' + esc + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '<circle cx="40" cy="44" r="3.2" fill="' + esc + '"/><circle cx="60" cy="44" r="3.2" fill="' + esc + '"/>' +
      '<circle cx="41" cy="43" r="1" fill="#fff"/><circle cx="61" cy="43" r="1" fill="#fff"/>' +
      '<path d="M27 70 Q50 80 73 70 L73 77 Q50 88 27 77 Z" fill="' + VERMELHO + '"/>' +
      '<path d="M60 76 l9 20 l-10 1 z" fill="' + VERMELHO_ESC + '"/>' +
      '<path d="M26 31 Q44 2 72 22 L84 16 Q56 12 74 31 Z" fill="' + VERMELHO + '"/>' +
      '<path d="M24 30 Q50 20 76 30 L76 36 Q50 26 24 36 Z" fill="' + BRANCO + '"/>' +
      '<circle cx="85" cy="16" r="5.5" fill="' + BRANCO + '"/></svg>';
  }

  function duende() {
    return '<svg viewBox="0 0 80 132" aria-hidden="true">' +
      '<rect x="26" y="102" width="9" height="20" fill="' + VERMELHO + '"/><rect x="45" y="102" width="9" height="20" fill="' + VERMELHO + '"/>' +
      '<rect x="26" y="108" width="9" height="4" fill="#fff"/><rect x="45" y="108" width="9" height="4" fill="#fff"/>' +
      '<path d="M35 120 v8 H20 q-8 0 -8 -6 q4 2 8 -2 Z" fill="' + VERDE_ESC + '"/><path d="M45 120 v8 h15 q8 0 8 -6 q-4 2 -8 -2 Z" fill="' + VERDE_ESC + '"/>' +
      '<path d="M18 92 L10 76 L16 72 L24 86 Z M62 92 L70 76 L64 72 L56 86 Z" fill="' + VERDE + '"/>' +
      '<circle cx="10" cy="76" r="4.5" fill="' + PELE + '"/><circle cx="70" cy="76" r="4.5" fill="' + PELE + '"/>' +
      '<path d="M22 66 H58 L66 104 H14 Z" fill="' + VERDE + '"/>' +
      '<rect x="15" y="88" width="50" height="6" fill="' + MARROM + '"/><rect x="35" y="87" width="10" height="8" rx="1.5" fill="none" stroke="' + DOURADO + '" stroke-width="2"/>' +
      '<path d="M20 66 L27 75 L33 66 L40 75 L47 66 L53 75 L60 66 Z" fill="' + VERMELHO + '"/>' +
      '<path d="M21 44 L7 34 L21 54 Z M59 44 L73 34 L59 54 Z" fill="' + PELE + '"/>' +
      '<circle cx="40" cy="46" r="20" fill="' + PELE + '"/>' +
      '<circle cx="30" cy="53" r="4" fill="#f08f8f" opacity=".7"/><circle cx="50" cy="53" r="4" fill="#f08f8f" opacity=".7"/>' +
      '<circle cx="33" cy="44" r="2.5" fill="#2b1a10"/><circle cx="47" cy="44" r="2.5" fill="#2b1a10"/>' +
      '<path d="M33 54 Q40 60 47 54" stroke="#2b1a10" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M20 34 Q30 -6 70 6 Q54 14 60 34 Z" fill="' + VERDE + '"/>' +
      '<rect x="17" y="29" width="46" height="9" rx="4.5" fill="' + VERMELHO + '"/>' +
      '<circle cx="71" cy="7" r="5" fill="' + DOURADO + '"/></svg>';
  }

  /* duende espiando: só a cabeça e as mãozinhas, para aparecer na beirada da tela */
  function duendeEspiando() {
    return '<svg viewBox="0 0 80 80" aria-hidden="true">' +
      '<path d="M21 52 L7 42 L21 62 Z M59 52 L73 42 L59 62 Z" fill="' + PELE + '"/>' +
      '<circle cx="40" cy="54" r="20" fill="' + PELE + '"/>' +
      '<circle cx="30" cy="61" r="4" fill="#f08f8f" opacity=".7"/><circle cx="50" cy="61" r="4" fill="#f08f8f" opacity=".7"/>' +
      '<circle cx="33" cy="52" r="2.5" fill="#2b1a10"/><circle cx="47" cy="52" r="2.5" fill="#2b1a10"/>' +
      '<path d="M34 63 Q40 68 46 63" stroke="#2b1a10" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M20 42 Q30 2 70 14 Q54 22 60 42 Z" fill="' + VERDE + '"/>' +
      '<rect x="17" y="37" width="46" height="9" rx="4.5" fill="' + VERMELHO + '"/><circle cx="71" cy="15" r="5" fill="' + DOURADO + '"/>' +
      '<ellipse cx="16" cy="76" rx="7" ry="5" fill="' + PELE + '"/><ellipse cx="64" cy="76" rx="7" ry="5" fill="' + PELE + '"/></svg>';
  }

  function boneco() {
    return '<svg viewBox="0 0 90 130" aria-hidden="true">' +
      '<circle cx="45" cy="98" r="30" fill="#fff" stroke="#c9d6e3" stroke-width="2"/>' +
      '<circle cx="45" cy="52" r="21" fill="#fff" stroke="#c9d6e3" stroke-width="2"/>' +
      '<path d="M24 52 L4 38 M66 52 L86 36 M10 42 l-6 -2 M80 40 l6 -4" stroke="' + MARROM + '" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      '<circle cx="38" cy="46" r="2.6" fill="#2b1a10"/><circle cx="52" cy="46" r="2.6" fill="#2b1a10"/>' +
      '<path d="M45 51 L60 55 L45 56 Z" fill="#e8812f"/>' +
      '<path d="M26 68 Q45 76 64 68 L64 75 Q45 83 26 75 Z" fill="' + VERMELHO + '"/><path d="M54 74 l6 18 l-8 0 z" fill="' + VERMELHO_ESC + '"/>' +
      '<circle cx="45" cy="90" r="3" fill="#2b1a10"/><circle cx="45" cy="102" r="3" fill="#2b1a10"/>' +
      '<rect x="27" y="28" width="36" height="5" rx="2" fill="#2b1a10"/><rect x="32" y="8" width="26" height="22" rx="2" fill="#2b1a10"/>' +
      '<rect x="32" y="22" width="26" height="5" fill="' + VERMELHO + '"/></svg>';
  }

  function presentes() {
    return '<svg viewBox="0 0 70 54" aria-hidden="true">' +
      '<rect x="4" y="20" width="34" height="32" rx="2" fill="' + VERMELHO + '"/><rect x="2" y="15" width="38" height="8" rx="2" fill="' + VERMELHO_ESC + '"/>' +
      '<rect x="18" y="15" width="6" height="37" fill="' + DOURADO + '"/>' +
      '<ellipse cx="15" cy="12" rx="7" ry="4" transform="rotate(-20 15 12)" fill="none" stroke="' + DOURADO + '" stroke-width="3"/>' +
      '<ellipse cx="27" cy="12" rx="7" ry="4" transform="rotate(20 27 12)" fill="none" stroke="' + DOURADO + '" stroke-width="3"/>' +
      '<rect x="40" y="30" width="26" height="22" rx="2" fill="' + VERDE + '"/><rect x="38" y="26" width="30" height="7" rx="2" fill="' + VERDE_ESC + '"/>' +
      '<rect x="50" y="26" width="6" height="26" fill="' + BRANCO + '"/><circle cx="53" cy="24" r="4" fill="' + BRANCO + '"/></svg>';
  }

  /* caixinha de presente sozinha, para espalhar pelas seções */
  var CAIXAS = [
    [VERMELHO, VERMELHO_ESC, DOURADO], [VERDE, VERDE_ESC, VERMELHO], [DOURADO, '#b98b2c', VERMELHO],
    [BRANCO, '#e4ddd0', VERMELHO], [VERMELHO, VERMELHO_ESC, BRANCO], [VERDE, VERDE_ESC, DOURADO]
  ];
  function caixinha(n) {
    var c = CAIXAS[n % CAIXAS.length];
    return '<svg viewBox="0 0 50 54" aria-hidden="true">' +
      '<rect x="6" y="22" width="38" height="30" rx="2.5" fill="' + c[0] + '" stroke="rgba(0,0,0,.08)"/>' +
      '<rect x="3" y="15" width="44" height="10" rx="2.5" fill="' + c[1] + '"/>' +
      '<rect x="22" y="15" width="6" height="37" fill="' + c[2] + '"/>' +
      '<ellipse cx="17" cy="11" rx="8" ry="4.6" transform="rotate(-22 17 11)" fill="none" stroke="' + c[2] + '" stroke-width="3.4"/>' +
      '<ellipse cx="33" cy="11" rx="8" ry="4.6" transform="rotate(22 33 11)" fill="none" stroke="' + c[2] + '" stroke-width="3.4"/>' +
      '<circle cx="25" cy="14" r="3.4" fill="' + c[2] + '"/></svg>';
  }

  /* gorro de Papai Noel para pendurar no nome do topo */
  function gorro() {
    return '<svg viewBox="0 0 60 46" aria-hidden="true">' +
      '<path d="M8 36 Q14 6 38 6 Q52 8 54 26 L48 30 Q46 18 38 16 Q46 30 50 36 Z" fill="' + VERMELHO + '"/>' +
      '<path d="M38 16 Q46 30 50 36 L44 36 Q40 26 38 16 Z" fill="' + VERMELHO_ESC + '" opacity=".5"/>' +
      '<rect x="4" y="33" width="50" height="11" rx="5.5" fill="' + BRANCO + '" stroke="#dfe6ee"/>' +
      '<circle cx="52" cy="29" r="6" fill="' + BRANCO + '" stroke="#dfe6ee"/></svg>';
  }

  function treno() {
    return '<svg viewBox="0 0 330 110" aria-hidden="true">' +
      /* rena */
      '<path d="M150 64 Q195 50 236 60" stroke="' + DOURADO + '" stroke-width="2.5" fill="none"/>' +
      '<g stroke="#5e3a20" stroke-width="5" stroke-linecap="round" fill="none">' +
        '<path d="M240 70 L230 90"/><path d="M250 72 L256 92"/><path d="M270 72 L262 92"/><path d="M280 68 L294 84"/></g>' +
      '<ellipse cx="260" cy="62" rx="30" ry="13" fill="#8a5a33"/>' +
      '<path d="M232 58 l-12 -6" stroke="#8a5a33" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M282 58 Q292 44 298 38" stroke="#8a5a33" stroke-width="11" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="304" cy="36" rx="12" ry="8" fill="#8a5a33"/>' +
      '<g stroke="#5e3a20" stroke-width="3" stroke-linecap="round" fill="none">' +
        '<path d="M298 30 l-6 -16 m3 8 l-9 -4 m6 -1 l-3 -9"/><path d="M304 29 l3 -17 m-1 8 l8 -6"/></g>' +
      '<circle cx="315" cy="36" r="4.5" fill="#e23b3b"/><circle cx="304" cy="33" r="1.8" fill="#2b1a10"/>' +
      '<path d="M276 54 Q282 66 290 50" stroke="' + VERMELHO + '" stroke-width="4" fill="none"/><circle cx="283" cy="61" r="3" fill="' + DOURADO + '"/>' +
      /* saco de presentes */
      '<circle cx="62" cy="48" r="20" fill="#7a4e2d"/><path d="M52 30 q10 -8 20 0" stroke="#5e3a20" stroke-width="4" fill="none"/>' +
      '<rect x="44" y="24" width="14" height="12" fill="' + VERDE + '"/><rect x="62" y="20" width="12" height="14" fill="' + DOURADO + '"/>' +
      /* Papai Noel */
      '<circle cx="96" cy="54" r="19" fill="' + VERMELHO + '"/>' +
      '<path d="M106 50 Q122 44 128 54" stroke="' + VERMELHO + '" stroke-width="8" stroke-linecap="round" fill="none"/>' +
      '<circle cx="129" cy="55" r="5" fill="#2b1a10"/>' +
      '<circle cx="102" cy="32" r="10" fill="' + PELE + '"/>' +
      '<path d="M92 34 Q102 56 113 34 Q102 40 92 34 Z" fill="' + BRANCO + '"/>' +
      '<circle cx="106" cy="30" r="1.8" fill="#2b1a10"/><circle cx="110" cy="34" r="2.4" fill="#f08f8f"/>' +
      '<path d="M91 26 Q96 6 116 14 L122 22 Q108 16 112 26 Z" fill="' + VERMELHO + '"/>' +
      '<rect x="90" y="23" width="24" height="6" rx="3" fill="' + BRANCO + '"/><circle cx="122" cy="22" r="4" fill="' + BRANCO + '"/>' +
      /* trenó */
      '<path d="M36 64 H124 Q144 64 146 44 L156 40 Q158 86 120 86 H52 Q36 86 36 64 Z" fill="' + VERMELHO + '"/>' +
      '<path d="M40 70 H128" stroke="' + DOURADO + '" stroke-width="3"/>' +
      '<g stroke="' + DOURADO + '" stroke-width="4" fill="none" stroke-linecap="round">' +
        '<path d="M60 86 V98 M118 86 V98"/><path d="M26 98 H136 Q156 98 158 82"/></g></svg>';
  }

  /* ---------- estilos ---------- */
  var css = '' +
    /* cores de Natal: troca as cores do próprio site (vermelho, verde) só enquanto durar o Natal */
    (d.cores ? ':root{' + d.cores + '}' : '') +
    '.natal-caixa{position:absolute;z-index:3;width:clamp(34px,4.2vw,54px);pointer-events:none;filter:drop-shadow(0 6px 8px rgba(0,0,0,.18))}' +
    '.natal-caixa svg{display:block;width:100%;animation:natal-mexe 4s ease-in-out infinite;transform-origin:50% 100%}' +
    '.natal-caixa.dupla{width:clamp(48px,6vw,76px)}' +
    '@keyframes natal-mexe{0%,86%,100%{transform:rotate(0)}89%{transform:rotate(-7deg)}92%{transform:rotate(6deg)}95%{transform:rotate(-3deg)}}' +
    '.natal-gorro{position:absolute;left:-.55em;top:-.62em;width:1.25em;transform:rotate(-24deg);pointer-events:none;z-index:2}' +
    '.natal-gorro svg{display:block;width:100%}' +
    '.natal-neve{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:' + Z + '}' +
    '.natal-pisca{position:absolute;left:0;right:0;top:100%;height:34px;pointer-events:none;overflow:visible;z-index:1}' +
    '.natal-pisca svg{display:block;width:100%;height:34px;overflow:visible}' +
    '.natal-pisca .lamp{animation:natal-pisca 2.4s ease-in-out infinite}' +
    '@keyframes natal-pisca{0%,100%{opacity:1}50%{opacity:.35}}' +
    '.natal-treno{position:fixed;left:0;top:clamp(90px,16vh,170px);width:clamp(150px,22vw,250px);pointer-events:none;z-index:' + Z + ';transform:translateX(-120%);opacity:0}' +
    '.natal-treno.voando{opacity:1;animation:natal-voa 15s linear forwards}' +
    '.natal-treno svg{display:block;width:100%;animation:natal-balanca 2.2s ease-in-out infinite}' +
    '@keyframes natal-voa{from{transform:translateX(-120%)}to{transform:translateX(calc(100vw + 20%))}}' +
    '@keyframes natal-balanca{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-12px) rotate(2deg)}}' +
    '.natal-espia{position:fixed;left:0;top:58%;width:64px;pointer-events:none;z-index:' + Z + ';transform:translateX(-110%) rotate(65deg);transition:transform .7s cubic-bezier(.3,1.4,.5,1)}' +
    '.natal-espia.aparece{transform:translateX(-24%) rotate(65deg)}' +
    '.natal-espia svg{display:block;width:100%}' +
    '.natal-cena{position:relative;overflow:hidden;padding:30px 12px 0;text-align:center;' +
      'background:linear-gradient(180deg,rgba(47,107,69,0) 0%,rgba(47,107,69,.07) 100%)}' +
    '.natal-frase{margin:0 auto 6px;font-family:' + (d.fonte || 'inherit') + ';font-size:clamp(1.1rem,2.4vw,1.55rem);line-height:1.1;color:' + VERMELHO + '}' +
    '.natal-frase span{color:' + VERDE + '}' +
    '.natal-sub{margin:0 auto 4px;font-size:.95rem;opacity:.8}' +
    '.natal-palco{position:relative;display:flex;align-items:flex-end;justify-content:center;gap:clamp(6px,2vw,26px);max-width:1100px;margin:0 auto;padding:0 8px}' +
    '.natal-palco > *{flex:none;position:relative;z-index:1;margin-bottom:-6px}' +
    '.natal-palco svg{display:block;width:100%;height:auto}' +
    '.natal-chao{position:relative;height:34px;margin-top:-6px;background:#fff;border-radius:50% 50% 0 0/26px 26px 0 0;box-shadow:inset 0 6px 10px rgba(160,185,210,.45)}' +
    '.n-p1{width:clamp(70px,11vw,130px)}.n-p2{width:clamp(48px,7vw,86px)}.n-p3{width:clamp(56px,8.5vw,104px)}' +
    '.n-ur{width:clamp(56px,7.5vw,96px)}.n-du{width:clamp(44px,6vw,74px)}.n-bo{width:clamp(56px,7.5vw,96px)}.n-pr{width:clamp(54px,7vw,92px)}' +
    '.natal-palco .n-ur svg{animation:natal-tchau 3.4s ease-in-out infinite;transform-origin:50% 100%}' +
    '.natal-palco .n-du svg{animation:natal-pula 1.8s ease-in-out infinite;transform-origin:50% 100%}' +
    '@keyframes natal-tchau{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}' +
    '@keyframes natal-pula{0%,70%,100%{transform:translateY(0)}80%{transform:translateY(-10px)}}' +
    '@media (max-width:600px){.n-so-pc{display:none}.natal-espia{width:48px}}' +
    '@media (max-width:400px){.n-p3{display:none}.natal-palco{gap:4px}}' +
    '@media (prefers-reduced-motion:reduce){.natal-pisca .lamp,.natal-palco svg,.natal-treno svg,.natal-caixa svg{animation:none!important}}';
  var estilo = document.createElement('style');
  estilo.id = 'natal-estilos';
  estilo.textContent = css;
  document.head.appendChild(estilo);

  function pronto(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  pronto(function () {
    var body = document.body;

    /* ---------- pisca-pisca pendurado embaixo do cabeçalho ---------- */
    var cab = d.cabecalho && document.querySelector(d.cabecalho);
    if (cab) {
      if (getComputedStyle(cab).position === 'static') cab.style.position = 'relative';
      var pisca = document.createElement('div');
      pisca.className = 'natal-pisca';
      pisca.setAttribute('aria-hidden', 'true');
      cab.appendChild(pisca);
      var CORES = [VERMELHO, DOURADO, VERDE, '#4a7fc1', '#e46aa0'];
      var desenhaPisca = function () {
        var w = Math.max(320, pisca.clientWidth || window.innerWidth), passo = 46, n = Math.ceil(w / passo) + 1, fio = 'M0 4', lamps = '';
        for (var i = 0; i < n; i++) {
          var x0 = i * passo, xm = x0 + passo / 2, x1 = x0 + passo;
          fio += ' Q' + xm + ' 18 ' + x1 + ' 4';
          var cor = CORES[i % CORES.length];
          lamps += '<g class="lamp" style="animation-delay:' + ((i % 5) * 0.45).toFixed(2) + 's">' +
            '<rect x="' + (xm - 2.5) + '" y="9" width="5" height="5" rx="1" fill="#3b3b3b"/>' +
            '<ellipse cx="' + xm + '" cy="20" rx="4.6" ry="7" fill="' + cor + '"/>' +
            '<ellipse cx="' + (xm - 1.4) + '" cy="17.5" rx="1.3" ry="2.4" fill="#fff" opacity=".7"/></g>';
        }
        pisca.innerHTML = '<svg viewBox="0 0 ' + w + ' 34" preserveAspectRatio="none" style="width:' + w + 'px">' +
          '<path d="' + fio + '" stroke="#2d4a35" stroke-width="1.6" fill="none"/>' + lamps + '</svg>';
      };
      desenhaPisca();
      var tPisca;
      window.addEventListener('resize', function () { clearTimeout(tPisca); tPisca = setTimeout(desenhaPisca, 200); });
    }

    /* ---------- gorro de Papai Noel no nome do topo ---------- */
    var logo = d.logo && document.querySelector(d.logo);
    if (logo) {
      if (getComputedStyle(logo).position === 'static') logo.style.position = 'relative';
      var g = document.createElement('span');
      g.className = 'natal-gorro';
      if (d.gorro) g.style.cssText = d.gorro; /* posição e tamanho próprios do gorro (opcional) */
      g.setAttribute('aria-hidden', 'true');
      g.innerHTML = gorro();
      logo.appendChild(g);
    }

    /* ---------- caixinhas de presente espalhadas pelas seções ---------- */
    if (d.presentes) {
      var LUGARES = [
        'top:14px;right:max(14px,3vw)', 'bottom:10px;left:max(10px,2vw)', 'top:18px;left:max(12px,2.4vw)', 'bottom:12px;right:max(12px,2.6vw)'
      ];
      [].forEach.call(document.querySelectorAll(d.presentes), function (sec, i) {
        if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
        var cx = document.createElement('span');
        var dupla = i % 3 === 1;
        cx.className = 'natal-caixa' + (dupla ? ' dupla' : '');
        cx.setAttribute('aria-hidden', 'true');
        cx.style.cssText = LUGARES[i % LUGARES.length];
        cx.innerHTML = dupla ? presentes() : caixinha(i);
        cx.firstChild.style.animationDelay = (i * 0.7 % 4).toFixed(1) + 's';
        sec.appendChild(cx);
      });
    }

    /* ---------- faixa de Natal antes do rodapé ---------- */
    var rodape = d.rodape && document.querySelector(d.rodape);
    var cena = document.createElement('section');
    cena.className = 'natal-cena';
    cena.setAttribute('aria-label', 'Feliz Natal');
    cena.innerHTML =
      '<p class="natal-frase">Feliz Natal <span>&amp;</span> boas festas!</p>' +
      '<div class="natal-palco" aria-hidden="true">' +
        '<div class="n-p2 n-so-pc">' + pinheiro() + '</div>' +
        '<div class="n-p1">' + pinheiro() + '</div>' +
        '<div class="n-pr">' + presentes() + '</div>' +
        '<div class="n-ur">' + ursinho() + '</div>' +
        '<div class="n-du">' + duende() + '</div>' +
        '<div class="n-bo">' + boneco() + '</div>' +
        '<div class="n-p3">' + pinheiro() + '</div>' +
        '<div class="n-p2 n-so-pc">' + pinheiro() + '</div>' +
      '</div><div class="natal-chao" aria-hidden="true"></div>';
    if (rodape && rodape.parentNode) rodape.parentNode.insertBefore(cena, rodape);
    else body.appendChild(cena);

    if (calmo) return; /* quem pede menos movimento fica só com os enfeites parados */

    /* ---------- neve caindo ---------- */
    var tela = document.createElement('canvas');
    tela.className = 'natal-neve';
    tela.setAttribute('aria-hidden', 'true');
    body.appendChild(tela);
    var ctx = tela.getContext('2d'), flocos = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function ajusta() {
      W = window.innerWidth; H = window.innerHeight;
      tela.width = W * dpr; tela.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var quantos = Math.round(Math.min(110, Math.max(35, W * H / 16000)));
      while (flocos.length < quantos) flocos.push(novoFloco(true));
      flocos.length = quantos;
    }
    function novoFloco(qualquerAltura) {
      return { x: Math.random() * W, y: qualquerAltura ? Math.random() * H : -8, r: 1.4 + Math.random() * 2.6,
        v: 0.35 + Math.random() * 0.9, fase: Math.random() * 6.28, balanco: 0.3 + Math.random() * 0.8, cristal: Math.random() < 0.18 };
    }
    ajusta();
    window.addEventListener('resize', ajusta);
    function neva() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flocos.length; i++) {
        var f = flocos[i];
        f.y += f.v; f.fase += 0.012; f.x += Math.sin(f.fase) * f.balanco * 0.5;
        if (f.y > H + 8) { flocos[i] = novoFloco(false); continue; }
        if (f.cristal) { /* floquinho em forma de estrela de seis pontas */
          var R = f.r * 2.4;
          ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.fase * 0.6);
          ctx.strokeStyle = 'rgba(120,150,180,.55)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
          for (var k = 0; k < 2; k++) {
            ctx.beginPath();
            for (var b = 0; b < 3; b++) { var a = b * Math.PI / 3; ctx.moveTo(-Math.cos(a) * R, -Math.sin(a) * R); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); }
            ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,.98)'; ctx.lineWidth = 1.4;
          }
          ctx.restore();
          continue;
        }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fill();
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(120,150,180,.45)'; ctx.stroke();
      }
      requestAnimationFrame(neva);
    }
    requestAnimationFrame(neva);

    /* ---------- Papai Noel passando de trenó de vez em quando ---------- */
    var voo = document.createElement('div');
    voo.className = 'natal-treno';
    voo.setAttribute('aria-hidden', 'true');
    voo.innerHTML = treno();
    body.appendChild(voo);
    function voa() {
      voo.classList.remove('voando'); void voo.offsetWidth; voo.classList.add('voando');
    }
    setTimeout(voa, 2500);
    setInterval(voa, 45000);

    /* ---------- duende espiando pela beirada da tela ---------- */
    var espia = document.createElement('div');
    espia.className = 'natal-espia';
    espia.setAttribute('aria-hidden', 'true');
    espia.innerHTML = duendeEspiando();
    body.appendChild(espia);
    function espiar() {
      espia.classList.add('aparece');
      setTimeout(function () { espia.classList.remove('aparece'); }, 3200);
    }
    setTimeout(espiar, 9000);
    setInterval(espiar, 32000);
  });
})();
