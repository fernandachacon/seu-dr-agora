// WhatsApp oficial (84) 4042-0431, link enviado pelo gerente em 17/11/2026
// Destino de TODOS os botões de consulta (topo, hero, passos, garantia, final, barra_mobile).
// Para reverter, troque por: 'https://seudragora.agendar.cc/#/login'
var CONSULTA_URL = 'https://seudragora.agendar.cc/#/agendamentos/pronto-atendimento/entrar';
// Horário de atendimento (America/Fortaleza): das 7h às 22h
var HORA_ABRE = 7, HORA_FECHA = 22;
// Avaliações do Google exibidas na seção #avaliacoes (texto exatamente como no Google; sem data relativa).
// Card só aparece se o texto estiver preenchido.
var AVALIACOES = [
  { nome: 'Nina Mesquita', estrelas: 5, texto: 'Fui muito bem atendida.\nAtendimento rápido e eficiente' },
  { nome: 'Pitty Rodrigues', estrelas: 5, texto: 'O médico foi muito atencioso, tirou minhas dúvidas e resolveu tudo rapidamente. Obrigado pelo cuidado e pela atenção. Recomendo! 😊' },
  { nome: 'Julio Cesar', estrelas: 5, texto: 'Experiência muito boa.\nAtendimento excelente e humanizado.\nSuper aprovado' },
  { nome: 'Juciara Mendes', estrelas: 5, texto: 'Super recomendo.\nGostei muito do atendimento,da consulta.\nO médico bem atencioso e passou vários exames.Coisa que hoje é difícil de encontrar nas consultas que vamos.' }
];
var WHATSAPP_URL = 'https://api.whatsapp.com/send/?phone=558440420431&text&type=phone_number&app_absent=0';

document.addEventListener('DOMContentLoaded', function () {
  // mobile menu toggle
  var toggle = document.querySelector('.menu-toggle');
  var menu = document.querySelector('.nav-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var isOpen = menu.classList.toggle('is-open');
      toggle.classList.toggle('is-open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen);
    });
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.classList.remove('is-open');
        toggle.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', false);
      });
    });
  }

  // botões de consulta apontam para a constante (Entrar/Área do paciente seguem em #/login)
  document.querySelectorAll('[data-consulta]').forEach(function (link) { link.href = CONSULTA_URL; });

  // repassa as UTMs da campanha para a plataforma (antes do #)
  var params = new URLSearchParams(window.location.search);
  var utms = new URLSearchParams();
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'].forEach(function (key) {
    if (params.get(key)) utms.set(key, params.get(key));
  });
  if (utms.toString()) {
    document.querySelectorAll('[data-platform]').forEach(function (link) {
      var url = new URL(link.href);
      utms.forEach(function (value, key) { url.searchParams.set(key, value); });
      link.href = url.toString();
    });
  }

  // H1 por canal: quem vem do Meta (Facebook/Instagram) vê a versão com dor/preço.
  // O H1 padrão (Google) fica no HTML para SEO e Quality Score. Teste: ?utm_source=meta
  var source = (params.get('utm_source') || '').toLowerCase();
  var h1 = document.querySelector('[data-h1-meta]');
  if (h1 && /^(meta|facebook|fb|instagram|ig)/.test(source)) {
    h1.innerHTML = h1.getAttribute('data-h1-meta');
  }

  // status do atendimento pelo horário de Fortaleza (teste: ?hora=23)
  var hora = parseInt(params.get('hora'), 10);
  if (isNaN(hora)) {
    try {
      hora = parseInt(new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Fortaleza', hour: '2-digit', hourCycle: 'h23' }).format(new Date()), 10);
    } catch (e) { hora = new Date().getHours(); }
  }
  var aberto = hora >= HORA_ABRE && hora < HORA_FECHA;
  document.querySelectorAll('.js-status').forEach(function (el) {
    el.setAttribute('data-state', aberto ? 'open' : 'closed');
    var t = el.querySelector('.js-status-text');
    if (t) t.textContent = aberto ? 'Atendimento aberto agora' : 'Abrimos às 7h';
  });
  document.querySelectorAll('.js-h1-when').forEach(function (el) { el.textContent = aberto ? 'hoje' : 'a partir das 7h'; });
  document.querySelectorAll('.js-closed-alt').forEach(function (el) { el.hidden = aberto; });

  // cards de avaliação
  var lista = document.getElementById('reviews-list');
  if (lista) {
    AVALIACOES.forEach(function (a) {
      if (!a.texto || a.texto.indexOf('[COLAR') !== -1) return;
      var card = document.createElement('figure'); card.className = 'review';
      var st = document.createElement('div'); st.className = 'st'; st.setAttribute('role', 'img');
      st.setAttribute('aria-label', a.estrelas + ' de 5 estrelas'); st.textContent = '★★★★★'.slice(0, a.estrelas);
      var q = document.createElement('blockquote'); q.textContent = a.texto;
      var cap = document.createElement('figcaption');
      var n = document.createElement('b'); n.textContent = a.nome;
      var o = document.createElement('small'); o.textContent = 'Avaliação no Google';
      cap.appendChild(n); cap.appendChild(o);
      card.appendChild(st); card.appendChild(q); card.appendChild(cap); lista.appendChild(card);
    });
    if (!lista.children.length) lista.hidden = true;
  }

  // WhatsApp
  document.querySelectorAll('.js-whatsapp').forEach(function (link) {
    if (WHATSAPP_URL) {
      link.href = WHATSAPP_URL;
      link.target = '_blank';
      link.rel = 'noopener';
    } else {
      link.addEventListener('click', function (e) { e.preventDefault(); });
    }
  });

  // eventos para o GTM: cliques em "Quero me consultar" e no WhatsApp
  window.dataLayer = window.dataLayer || [];
  document.querySelectorAll('[data-cta]').forEach(function (el) {
    el.addEventListener('click', function () {
      var where = el.getAttribute('data-cta');
      var event = 'clique_consulta';
      if (where.indexOf('whatsapp') === 0) event = 'clique_whatsapp';
      if (where === 'instagram') event = 'clique_instagram';
      if (where === 'avaliacoes_google') event = 'clique_avaliacoes';
      window.dataLayer.push({ event: event, cta_posicao: where });
    });
  });

  // evento para o GTM: play no vídeo de apresentação (uma vez por visita)
  var video = document.querySelector('.js-video');
  if (video) {
    video.addEventListener('play', function () {
      window.dataLayer.push({ event: 'play_video_apresentacao' });
    }, { once: true });
  }

  // barra fixa de conversão no mobile: aparece depois que o botão do topo sai da tela
  var bar = document.querySelector('.mbar');
  var heroCta = document.getElementById('hero-cta');
  if (bar && heroCta && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var on=!entries[0].isIntersecting && entries[0].boundingClientRect.top < 0; bar.classList.toggle('on', on); document.body.classList.toggle('mbar-on', on);
    }).observe(heroCta);
  }

  // FAQ: mantém só uma resposta aberta por vez
  var faqItems = document.querySelectorAll('.faq details');
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqItems.forEach(function (other) { if (other !== item) other.open = false; });
    });
  });

  var year = document.querySelector('.js-year');
  if (year) year.textContent = new Date().getFullYear();
});

// ===== efeitos de navegação (suaves, sem blur) =====
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els=document.querySelectorAll('.rv');
  if(reduce||!('IntersectionObserver' in window)){els.forEach(function(el){el.classList.add('in')});}
  else{
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -4% 0px'});
    els.forEach(function(el){io.observe(el)});
  }
  var pg=document.getElementById('prog');
  if(pg){var sc=function(){pg.style.transform='scaleX('+(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')'};addEventListener('scroll',sc,{passive:true});sc();}
})();
