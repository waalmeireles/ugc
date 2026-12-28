/* =========================================================
   PT | ENG: tradução do portfólio para o inglês
   O site continua escrito em português no index.html. Quando a pessoa toca em "eng",
   este arquivo troca cada texto pela versão em inglês da lista abaixo (e volta ao tocar em "pt").
   - A escolha fica guardada no navegador da pessoa.
   - Quem abre o site com o navegador em outra língua já cai no inglês.
   - Para mandar o link já em inglês para uma marca de fora: .../ugc/?lang=en
   Texto novo que não estiver na lista continua em português (ex.: um vídeo novo do painel).
   ========================================================= */
(function () {
  'use strict';

  const EN = {
    /* aba do navegador e topo */
    'Walquíria Meireles | UGC Creator e UGC Canvas': 'Walquíria Meireles | UGC Creator & UGC Canvas',
    'Pular para o conteúdo': 'Skip to content',
    'Eu sou': 'About me',
    'Nichos': 'Niches',
    'Fotos': 'Photos',
    'Serviços': 'Services',
    'Depoimentos': 'Testimonials',
    'Contato': 'Contact',

    /* decoração de Natal (js/natal.js, só até 25/12/2026) */
    'Feliz Natal': 'Merry Christmas',
    'boas festas!': 'happy holidays!',
    /* decoração de Réveillon (js/reveillon.js, só até 03/01/2027) */
    'Feliz 2027!': 'Happy 2027!',
    'Que o novo ano venha cheio de bons conteúdos ✦': 'Here’s to a new year full of great content ✦',
    'Agenda 2027 aberta': '2027 bookings open',
    'Feliz Ano Novo': 'Happy New Year',
    'Walquíria Meireles, voltar ao início': 'Walquíria Meireles, back to the top',
    'Abrir menu': 'Open menu',
    'Fechar menu': 'Close menu',
    'Menu principal': 'Main menu',

    /* capa */
    'UGC Creator em Brasília': 'UGC Creator in Brasília, Brazil',
    'UGC, criatividade e edição para transformar ideias em': 'UGC, creativity and editing to turn ideas into',
    'conteúdos que se destacam': 'content that stands out',
    'Falar comigo': 'Let’s talk',
    'Ver os trabalhos': 'See my work',
    '+3 milhões': '+3 million',
    'de views no UGC Canvas': 'views on UGC Canvas',
    'em 30 dias': 'in 30 days',
    'vídeos entregues': 'videos delivered',
    'marcas atendidas': 'brands served',
    'nichos atendidos': 'niches covered',
    'UGC CREATOR ✦ BRASÍLIA ✦ FEITO COM CARINHO ✦': 'UGC CREATOR ✦ BRASÍLIA ✦ MADE WITH LOVE ✦',
    'Walquíria Meireles em retrato de estúdio, de camisa preta, sorrindo de leve': 'Studio portrait of Walquíria Meireles in a black shirt, smiling softly',
    'Marcas com quem já trabalhei': 'Brands I have worked with',

    /* recebidos */
    'Recebidos das marcas': 'Gifts from brands',
    'recebidos com carinho': 'sent with love',
    'Cada caixinha é uma marca que': 'Every little box is a brand that',
    'confiou no meu trabalho': 'trusted my work',
    'Walquíria rindo de olhos fechados, abraçando uma pilha de caixas de marcas': 'Walquíria laughing with her eyes closed, hugging a stack of brand boxes',
    'Walquíria sentada no tapete atrás de uma pilha de caixas de marcas, olhando de lado': 'Walquíria sitting on the rug behind a stack of brand boxes, looking to the side',

    /* sobre */
    'atriz & circense': 'actress & circus artist',
    'oi, marcas!': 'hi, brands!',
    'prazer,': 'nice to meet you,',
    'Eu sou…': 'I am…',
    'Creator nordestina no DF, atriz e circense. Trago toda essa bagagem cênica para o universo do conteúdo, combinando UGC tradicional, storytelling e edições estratégicas.':
      'A creator from Brazil’s Northeast, based in Brasília, and also an actress and circus artist. I bring all that stage experience into content, combining classic UGC, storytelling and strategic editing.',
    'Sou especialista em UGC Canvas, aplicando essa metodologia para estruturar vídeos de alto impacto que geram resultados sólidos e consistentes para as marcas.':
      'I specialize in UGC Canvas, using this method to build high impact videos that deliver solid, consistent results for brands.',
    'Com mais de 100 vídeos entregues para +60 marcas (Beleza, Moda, Fitness, Casa, Pet e Tech), cada produção une interpretação, criatividade e alinhamento estratégico, garantindo segurança do conceito até o resultado final.':
      'With over 100 videos delivered to 60+ brands (Beauty, Fashion, Fitness, Home, Pet and Tech), every production blends acting, creativity and strategy, so you can feel confident from the first idea to the final cut.',
    'Estilos de conteúdo': 'Content styles',
    'UGC tradicional · Conteúdo com linguagem nativa · Abordagens criativas': 'Classic UGC · Platform native content · Creative approaches',
    'Criação e produção': 'Creation & production',
    'Storytelling · Interpretação · Edição criativa · Construção de cenas': 'Storytelling · Acting · Creative editing · Scene building',
    'Vertentes de atuação': 'What I do',
    'UGC · UGC Canvas · Influência · Edição de vídeo': 'UGC · UGC Canvas · Influencer content · Video editing',
    'Comigo, você recebe': 'Working with me, you get',
    'Roteiro aprovado antes de gravar': 'A script approved before filming',
    ', para você ver a ideia no papel primeiro.': ', so you see the idea on paper first.',
    'Uma rodada de ajuste inclusa': 'One round of revisions included',
    ', sem custo extra.': ', at no extra cost.',
    'Entrega em até 72 horas úteis': 'Delivery within 72 business hours',
    'depois da aprovação do roteiro.': 'after the script is approved.',
    'UGC Creator ✦ Brasília': 'UGC Creator ✦ Brasília, Brazil',
    'Walquíria Meireles sorrindo, de cabelo solto e blusa preta': 'Walquíria Meireles smiling, hair down, in a black top',
    'Walquíria Meireles caracterizada como palhaça, com maquiagem artística vermelha e branca e capuz vermelho': 'Walquíria Meireles in character as a clown, with red and white stage makeup and a red hood',
    'Walquíria Meireles de cabelo cacheado e camiseta branca estampada, olhando para a câmera': 'Walquíria Meireles with curly hair and a white printed t-shirt, looking at the camera',

    /* trabalhos por nicho */
    'na vitrine': 'on display',
    'Trabalhos por nicho': 'Work by niche',
    'Escolha um nicho e veja o que eu já criei por lá.': 'Pick a niche and see what I have created there.',
    'Carregando os vídeos...': 'Loading videos...',
    'Vídeos novos chegando em breve ✦': 'New videos coming soon ✦',
    'Filtrar trabalhos por nicho': 'Filter work by niche',
    'Todos': 'All',
    'Tech e serviços': 'Tech & services',
    'Beleza e autocuidado': 'Beauty & self-care',
    'Moda e acessórios': 'Fashion & accessories',
    'Fitness e bem-estar': 'Fitness & wellness',
    'Casa e decoração': 'Home & decor',
    'Vídeos anteriores': 'Previous videos',
    'Próximos vídeos': 'Next videos',
    /* nomes de vídeos que não são marca */
    'Caminha pet': 'Pet bed',
    'Escova pet': 'Pet brush',
    'Arranhador Gato': 'Cat scratcher',
    'Magnésio': 'Magnesium',
    'Do 0 ao UGC de sucesso': 'From zero to successful UGC',
    'Pijama Julia Gontijo': 'Julia Gontijo pajamas',

    /* galeria */
    'em fotos': 'in photos',
    'Galeria de fotos': 'Photo gallery',
    'Fotos com produto que eu crio para as marcas: naturais, criativas e com cara de gente de verdade.': 'Product photos I create for brands: natural, creative and real.',
    'Foto ampliada': 'Enlarged photo',
    'Foto anterior': 'Previous photo',
    'Próxima foto': 'Next photo',
    'Fechar foto': 'Close photo',
    'Fotos penduradas no varal, deslize para o lado': 'Photos hanging on a clothesline, swipe sideways',
    'deslize pro lado': 'swipe sideways',
    'Walquíria segurando o hidratante Johnson’s Frutas Vermelhas encostado no rosto, sorrindo de canto': 'Walquíria holding the Johnson’s Red Fruits body lotion against her face, with a half smile',
    'Walquíria colocando o hidratante Johnson’s Frutas Vermelhas na palma da mão': 'Walquíria pouring the Johnson’s Red Fruits body lotion into her palm',
    'Walquíria segurando a paleta e o iluminador Wonder da Ruby Rose na frente do rosto, sorrindo': 'Walquíria smiling, holding the Ruby Rose Wonder palette and highlighter in front of her face',
    'Walquíria com o perfume Be Verde Escuro na frente do rosto': 'Walquíria with the Be Verde Escuro perfume in front of her face',
    'Walquíria com o gel de limpeza e o hidratante facial Monange': 'Walquíria with the Monange cleansing gel and face moisturizer',
    'Walquíria de body preto e short jeans, com as mãos na cabeça': 'Walquíria in a black bodysuit and denim shorts, hands on her head',
    'Walquíria equilibrando o shampoo Lisos & Soltos da Muriel na cabeça': 'Walquíria balancing the Muriel Lisos & Soltos shampoo on her head',
    'Walquíria na piscina com os protetores solares Cenoura & Bronze': 'Walquíria in the pool with Cenoura & Bronze sunscreens',
    'Walquíria piscando, com o protetor em bastão Avon Renew na testa': 'Walquíria winking, with the Avon Renew sunscreen stick on her forehead',
    'Walquíria entre o shampoo e o condicionador Seda Ceramidas': 'Walquíria between the Seda Ceramidas shampoo and conditioner',
    'Mão segurando três sachês de Churu da Inaba enquanto dois gatos cheiram': 'A hand holding three Inaba Churu pouches while two cats sniff them',
    'Walquíria pingando o Sérum Egípcio da Da Terra no rosto': 'Walquíria dropping the Da Terra Egyptian Serum on her face',
    'Walquíria de cropped e saia longa pretos ao lado de uma ilustração dela no mesmo look': 'Walquíria in a black crop top and long skirt next to an illustration of herself in the same outfit',
    'Walquíria sorrindo atrás da paleta e do gloss Wonder da Ruby Rose': 'Walquíria smiling behind the Ruby Rose Wonder palette and lip gloss',
    'Walquíria ao fundo, desfocada, segurando o Óleo Extraordinário Elseve da L’Oréal em primeiro plano': 'Walquíria out of focus in the background, holding L’Oréal Elseve Extraordinary Oil in the foreground',
    'Walquíria com a máscara Lisos & Soltos da Muriel perto do rosto': 'Walquíria with the Muriel Lisos & Soltos hair mask near her face',
    'Walquíria de perfil usando uma máscara facial de tecido': 'Walquíria in profile wearing a sheet face mask',
    'Walquíria sorrindo de olhos fechados com o Sérum Egípcio da Da Terra no queixo': 'Walquíria smiling with her eyes closed, the Da Terra Egyptian Serum at her chin',

    /* meus números */
    'números que falam por mim': 'numbers that speak for me',
    'de views em 30 dias': 'views in 30 days',
    'lugar no ranking de creators': 'place in the creator ranking',
    'vídeos em um mês': 'videos in one month',
    'dias seguidos postando': 'days of posting in a row',
    '1º': '1st',
    '1º lugar': '1st place',
    '1º lugar no ranking · 3,42 mi no mês': '1st in the ranking · 3.42M in the month',
    'meus resultados no UGC Canvas': 'my UGC Canvas results',
    '1 milhão': '1 million',
    '2,2 milhões': '2.2 million',
    '3 milhões': '3 million',
    'até 9/nov': 'through Nov 9',
    'até 16/nov': 'through Nov 16',
    'até 29/nov': 'through Nov 29',
    'toque nos prints para ver de pertinho': 'tap the screenshots for a closer look',
    'Print ampliado': 'Enlarged screenshot',
    'Fechar print': 'Close screenshot',
    'Ranking do UGC Canvas: 1º lugar com 3,42 mi de views no mês': 'UGC Canvas ranking: 1st place with 3.42M views in the month',
    'Ranking do UGC Canvas com Walquíria em 1º lugar, 3,42 mi de views no mês': 'UGC Canvas ranking with Walquíria in 1st place, 3.42M views in the month',
    'Painel do Instagram: 1.071.202 visualizações em 30 dias': 'Instagram dashboard: 1,071,202 views in 30 days',
    'Painel do Instagram com 1.071.202 visualizações em 30 dias': 'Instagram dashboard showing 1,071,202 views in 30 days',
    'Painel do Instagram: 2.272.333 visualizações em 30 dias': 'Instagram dashboard: 2,272,333 views in 30 days',
    'Painel do Instagram com 2.272.333 visualizações em 30 dias': 'Instagram dashboard showing 2,272,333 views in 30 days',
    'Painel do Instagram: 3.056.116 visualizações em 30 dias': 'Instagram dashboard: 3,056,116 views in 30 days',
    'Painel do Instagram com 3.056.116 visualizações em 30 dias': 'Instagram dashboard showing 3,056,116 views in 30 days',

    /* UGC Canvas */
    'os que mais bombaram': 'the biggest hits',
    'Vídeos em destaque': 'Featured videos',
    'projetos de UGC Canvas': 'UGC Canvas projects',
    'ver mais no UGC Canvas': 'see more on UGC Canvas',
    'mais visto': 'most viewed',
    'de views': 'views',
    'minha galeria': 'my gallery',
    'Uma seleção dos meus trabalhos de UGC Canvas, criados para marcas que querem conteúdo com cara de gente de verdade.': 'A selection of my UGC Canvas work, made for brands that want content that feels real.',
    'Campanhas ativas': 'Active campaigns',
    'Campanhas encerradas': 'Past campaigns',
    'A campanha terminou, mas os vídeos ficaram aqui. Abra a pasta para assistir.': 'The campaign is over, but the videos are still here. Open a folder to watch.',
    'Ver perfil': 'View profile',
    'ver perfil': 'view profile',
    'Toque num vídeo para assistir.': 'Tap a video to watch.',
    'Fechar pasta': 'Close folder',
    'Espiritualidade': 'Spirituality',
    'Estudos': 'Studies',
    'Achadinhos e promoções': 'Finds & deals',
    'Edição': 'Editing',
    'Carreiras e currículo': 'Careers & résumés',
    'Relacionamento': 'Dating & relationships',

    /* serviços */
    'do roteiro à entrega': 'from script to delivery',
    'Como eu te ajudo': 'How I can help',
    'Vídeo UGC': 'UGC video',
    'Roteiro, gravação e edição de vídeos verticais com linguagem natural, pensados para Reels, TikTok e Shorts.': 'Scripting, filming and editing of vertical videos with a natural feel, made for Reels, TikTok and Shorts.',
    'Corte para anúncio': 'Ad cuts',
    'Versões com ganchos diferentes, legendas e duração certinha para testar nas suas campanhas pagas.': 'Versions with different hooks, captions and the right length to test in your paid campaigns.',
    'Um perfil criado e dedicado 100% ao seu produto ou serviço, com conteúdo contínuo que amplia o alcance e gera muito mais resultado para a sua marca.': 'A profile created and dedicated 100% to your product or service, with ongoing content that grows your reach and drives far more results for your brand.',
    'A primeira impressão do seu produto contada com emoção, da embalagem ao primeiro uso.': 'The first impression of your product told with real emotion, from the packaging to the first use.',
    'Publicação no meu perfil': 'Post on my profile',
    'O conteúdo vai ao ar no @euwalmeireles em parceria com a sua marca, falando direto com a minha comunidade.': 'The content goes live on @euwalmeireles as a collab with your brand, speaking straight to my community.',
    'Pacote mensal': 'Monthly package',
    'Uma quantidade fixa de conteúdos por mês, com calendário combinado e condição especial.': 'A fixed amount of content every month, with an agreed calendar and a special rate.',

    /* depoimentos */
    'quem já provou, aprovou': 'tried, tested, approved',
    'O que as marcas dizem': 'What brands say',
    'Marca parceira': 'Partner brand',
    'Depoimentos anteriores': 'Previous testimonials',
    'Próximos depoimentos': 'Next testimonials',
    'Meu Deus, que lindo! Está com roteiro ótimo, takes inteligentes!': 'Oh my God, this is beautiful! Great script, smart shots!',
    'Tá muito bom! Eu amei sua CTA.': 'This is really good! I loved your CTA.',
    'Acabei de ver o vídeo! Ficou perfeito! Do jeito que estávamos pensando. Sem alterações.': 'I just watched the video! It’s perfect! Exactly what we had in mind. No changes needed.',
    'Vieram bastantes pacientes através de você. Agradecemos o conteúdo, gerou um ótimo retorno e visibilidade.': 'A lot of patients came to us through you. Thank you for the content, it brought great returns and visibility.',
    'Obrigada, Walquíria! Ótimo trabalho, gostamos bastante da edição, gravação e ideias. Esperamos próximas oportunidades de trabalharmos juntos.': 'Thank you, Walquíria! Great work, we really liked the editing, the filming and the ideas. We look forward to working together again.',
    'Que desempenho maravilhoso em julho, parabéns! Você alcançou resultados incríveis que refletem todo o seu esforço e talento. Estamos muito felizes com a parceria e acreditamos muito no seu potencial!': 'What an amazing performance in July, congratulations! You achieved incredible results that reflect all your effort and talent. We are so happy with this partnership and truly believe in your potential!',

    /* contato */
    'vamos conversar?': 'shall we talk?',
    'Bora criar juntos': 'Let’s create together',
    'Me conta um pouco sobre a sua marca e seu produto! Te respondo rapidinho com uma ideia de roteiro e uma proposta sob medida para o seu projeto.': 'Tell me a little about your brand and your product! I’ll get back to you quickly with a script idea and a proposal tailored to your project.',
    'Chamar no WhatsApp': 'Message me on WhatsApp',
    'Mandar um e-mail': 'Send an email',
    'Ver o Instagram': 'See my Instagram',
    'Ver o TikTok': 'See my TikTok',
    'Prefere deixar um recado? Escreve aqui:': 'Prefer to leave a message? Write it here:',
    'Marca ou empresa *': 'Brand or company *',
    'Instagram da marca': 'Brand’s Instagram',
    'E-mail': 'Email',
    'Mensagem': 'Message',
    '@suamarca': '@yourbrand',
    '(00) 00000-0000': '+00 00 00000-0000',
    'Conta um pouco do produto e do que você precisa': 'Tell me a bit about the product and what you need',
    'Enviar recado': 'Send message',
    'Enviando...': 'Sending...',
    'Recebi! Te respondo rapidinho ✦': 'Got it! I’ll get back to you soon ✦',
    'Escreve o nome da marca ou empresa, por favor.': 'Please write the brand or company name.',
    'Deixa um e-mail ou um WhatsApp para eu conseguir te responder.': 'Leave an email or a WhatsApp number so I can reply.',
    'Esse e-mail parece incompleto. Confere pra mim?': 'This email looks incomplete. Could you check it?',
    'Não consegui enviar agora. Me chama no WhatsApp que eu respondo rapidinho!': 'I couldn’t send it right now. Message me on WhatsApp and I’ll reply quickly!',
    'Walquíria Meireles sorrindo, sentada numa cadeira branca, de camiseta branca e calça laranja': 'Walquíria Meireles smiling, sitting on a white chair, in a white t-shirt and orange pants',
    'Brasília, DF ✦ @euwalmeireles': 'Brasília, Brazil ✦ @euwalmeireles',
    'Cidade:': 'City:',
    'Brasília, DF': 'Brasília, Brazil',
    'E-mail:': 'Email:',

    /* contatos fixos no canto de baixo */
    'fale comigo': 'let’s talk',
    'Meus contatos': 'My contacts',

    /* rodapé */
    'UGC Creator em Brasília ✦ beleza, moda e acessórios, fitness e bem-estar, casa e decoração, pet e tech': 'UGC Creator in Brasília, Brazil ✦ beauty, fashion & accessories, fitness & wellness, home & decor, pet and tech',
    'Walquíria Meireles. Todos os direitos reservados.': 'Walquíria Meireles. All rights reserved.',
    'Voltar ao topo': 'Back to top'
  };

  /* "982,8 mil" vira "982.8K" e "1,9 milhão" vira "1.9M" */
  const numero = (s) => {
    const m = String(s).trim().match(/^(\d+(?:,\d+)?)\s*(mil|milhão|milhões|mi)$/);
    if (!m) return null;
    return m[1].replace(',', '.') + (m[2] === 'mil' ? 'K' : 'M');
  };
  const ou = (s) => (s in EN ? EN[s] : (numero(s) || s));

  /* textos que o site monta sozinho, com partes que mudam */
  const REGRAS = [
    [/^(\+?)(\d{1,3}(?:\.\d{3})+)$/, (m) => m[1] + m[2].replace(/\./g, ',')],
    [/^(\d+(?:,\d+)?\s*(?:mil|milhão|milhões|mi))$/, (m) => numero(m[1])],
    [/^(\d+) vídeos?$/, (m) => `${m[1]} ${m[1] === '1' ? 'video' : 'videos'}`],
    [/^(\d+) vídeos? em (.+)$/, (m) => `${m[1]} ${m[1] === '1' ? 'video' : 'videos'} in ${ou(m[2])}`],
    [/^Assistir ao vídeo de (\S+) no (\S+), (.+?) de views( \(abre o Instagram\))?$/,
      (m) => `Watch the video by ${m[1]} on ${m[2]}, ${ou(m[3])} views${m[4] ? ' (opens Instagram)' : ''}`],
    [/^Assistir ao vídeo com (.+) de views$/, (m) => `Watch the video with ${ou(m[1])} views`],
    [/^Assistir ao vídeo (\d+)$/, (m) => `Watch video ${m[1]}`],
    [/^Assistir ao vídeo (.+), nicho (.+)$/, (m) => `Watch the ${ou(m[1])} video, ${ou(m[2])} niche`],
    [/^Ampliar foto: (.+)$/, (m) => `Enlarge photo: ${ou(m[1])}`],
    [/^Ver o perfil (\S+), campanha (.+) encerrada$/, (m) => `View profile ${m[1]}, past campaign ${m[2]}`],
    [/^Ver o perfil (\S+), (.+)$/, (m) => `View profile ${m[1]}, ${ou(m[2])}`],
    [/^Abrir a pasta da campanha (.+) no perfil (\S+), (\d+) vídeos$/, (m) => `Open the ${m[1]} campaign folder on ${m[2]}, ${m[3]} videos`],
    [/^(.+?) · campanha (.+?) · encerrada( ·)?$/, (m) => `${ou(m[1])} · ${m[2]} campaign · ended${m[3] || ''}`],
    [/^(.+?) · encerrada( ·)?$/, (m) => `${ou(m[1])} · ended${m[2] || ''}`],
    [/^E-mail copiado: (.+)$/, (m) => `Email copied: ${m[1]}`]
  ];

  const traduz = (texto) => {
    const chave = texto.replace(/\s+/g, ' ').trim();
    if (!chave) return null;
    let en = EN[chave];
    if (en === undefined) {
      for (const [re, f] of REGRAS) {
        const m = chave.match(re);
        if (m) { en = f(m); break; }
      }
    }
    if (en === undefined || en === null || en === chave) return null;
    /* mantém os espaços de antes e de depois, que separam o texto das palavras em negrito */
    const antes = texto.match(/^\s*/)[0];
    const depois = texto.match(/\s*$/)[0];
    return antes + en + depois;
  };

  const ATRIBUTOS = ['alt', 'aria-label', 'placeholder', 'title', 'data-alt'];
  let lingua = 'pt';
  const textos = new Map();    /* nó de texto -> { pt, en } */
  const atributos = new Map(); /* elemento -> { atributo: { pt, en } } */

  const trocaTexto = (no) => {
    const p = no.parentNode;
    if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || (p.closest && p.closest('.idioma'))) return;
    const ja = textos.get(no);
    if (ja && no.data === ja.en) return;
    const en = traduz(no.data);
    if (en === null) { textos.delete(no); return; }
    textos.set(no, { pt: no.data, en });
    no.data = en;
  };
  const trocaAtributo = (el, nome) => {
    const valor = el.getAttribute(nome);
    if (valor === null) return;
    const doEl = atributos.get(el) || {};
    if (doEl[nome] && valor === doEl[nome].en) return;
    const en = traduz(valor);
    if (en === null) { delete doEl[nome]; return; }
    doEl[nome] = { pt: valor, en };
    atributos.set(el, doEl);
    el.setAttribute(nome, en);
  };
  const percorre = (raiz) => {
    if (raiz.nodeType === Node.TEXT_NODE) { trocaTexto(raiz); return; }
    if (raiz.nodeType !== Node.ELEMENT_NODE) return;
    const andador = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    let no;
    while ((no = andador.nextNode())) trocaTexto(no);
    const els = [raiz, ...raiz.querySelectorAll('[' + ATRIBUTOS.join('],[') + ']')];
    els.forEach((el) => ATRIBUTOS.forEach((a) => { if (el.hasAttribute && el.hasAttribute(a)) trocaAtributo(el, a); }));
  };
  const voltaPortugues = () => {
    textos.forEach((v, no) => { if (no.data === v.en) no.data = v.pt; });
    atributos.forEach((doEl, el) => Object.keys(doEl).forEach((a) => {
      if (el.getAttribute(a) === doEl[a].en) el.setAttribute(a, doEl[a].pt);
    }));
    textos.clear();
    atributos.clear();
  };

  /* o site monta partes depois (vídeos do painel, pastas, recados do formulário):
     tudo que aparece ou muda enquanto está em inglês é traduzido na hora */
  const vigia = new MutationObserver((mudancas) => {
    if (lingua !== 'en') return;
    mudancas.forEach((m) => {
      if (m.type === 'characterData') trocaTexto(m.target);
      else if (m.type === 'attributes') trocaAtributo(m.target, m.attributeName);
      else m.addedNodes.forEach(percorre);
    });
  });
  vigia.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });

  const botoes = document.querySelectorAll('.idioma [data-lingua]');
  const aplica = (nova, guarda) => {
    lingua = nova;
    document.documentElement.lang = nova === 'en' ? 'en' : 'pt-BR';
    if (nova === 'en') percorre(document.documentElement); else voltaPortugues();
    botoes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lingua === nova)));
    if (guarda) { try { localStorage.setItem('wal-idioma', nova); } catch (_) {} }
  };
  botoes.forEach((b) => b.addEventListener('click', () => { if (b.dataset.lingua !== lingua) aplica(b.dataset.lingua, true); }));

  /* qual língua abre: ?lang=en no link > escolha guardada > língua do navegador */
  let inicial = 'pt';
  try {
    const pedido = new URLSearchParams(location.search).get('lang');
    const guardada = localStorage.getItem('wal-idioma');
    if (pedido) inicial = /^en/i.test(pedido) ? 'en' : 'pt';
    else if (guardada) inicial = guardada;
    else if (!(navigator.languages || [navigator.language]).some((l) => /^pt/i.test(l || ''))) inicial = 'en';
  } catch (_) {}
  if (inicial === 'en') aplica('en', false);
})();
