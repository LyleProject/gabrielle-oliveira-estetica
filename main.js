/* Gabrielle Oliveira | Estética Avançada */
(function () {
  'use strict';

  var WHATS = '5511966367618';
  var MSG_PADRAO = 'Olá, Gabi! Vim pelo site e gostaria de agendar uma avaliação.';
  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Versão de época: tira do HTML os blocos das outras versões */
  var versao = document.documentElement.getAttribute('data-versao');
  $$('[data-v]').forEach(function (el) { if (el.dataset.v !== versao) el.remove(); });

  /* Seletor de prévia: marca a versão que está no ar */
  $$('.previa a').forEach(function (a) {
    if (a.dataset.previa === versao) a.setAttribute('aria-current', 'true');
  });

  /* A chamada principal do hero leva a mensagem da época */
  var msgEpoca = {
    natal: 'Olá, Gabi! Vi o especial de Natal no site e quero me presentear com uma avaliação.',
    'ano-novo': 'Olá, Gabi! Quero começar o ano cuidando de mim. Gostaria de agendar uma avaliação.'
  };
  $$('.js-wa-epoca').forEach(function (a) { if (msgEpoca[versao]) a.dataset.msg = msgEpoca[versao]; });

  /* Links do WhatsApp com mensagem pronta */
  $$('.js-wa').forEach(function (a) {
    a.href = 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(a.dataset.msg || MSG_PADRAO);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* Anos dinâmicos */
  var hoje = new Date();
  var anoVirada = hoje.getMonth() >= 6 ? hoje.getFullYear() + 1 : hoje.getFullYear();
  $$('.js-ano').forEach(function (el) { el.textContent = anoVirada; });
  var anoAtual = $('#anoAtual');
  if (anoAtual) anoAtual.textContent = hoje.getFullYear();

  /* Topo e botão flutuante */
  var topo = $('#topo'), flutua = $('.wa-flutua'), botoesNaTela = 0;
  /* O botão flutuante some sempre que já existe um botão de agendamento na tela, para nunca ficar por cima deles */
  if ('IntersectionObserver' in window) {
    var obsBotoes = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) { botoesNaTela += i.isIntersecting ? 1 : (i.target._visto ? -1 : 0); i.target._visto = i.isIntersecting; });
      aoRolarTopo();
    });
    $$('main .btn, main .lista__btn, .rodape').forEach(function (el) { obsBotoes.observe(el); });
  }
  function aoRolarTopo() {
    var y = window.scrollY;
    topo.classList.toggle('is-rolado', y > 30);
    flutua.classList.toggle('is-visivel', y > 500 && botoesNaTela === 0);
  }

  /* Menu mobile */
  var hamb = $('#hamb'), menu = $('#menu');
  function fecharMenu() {
    menu.classList.remove('is-aberto');
    document.body.classList.remove('menu-aberto');
    hamb.setAttribute('aria-expanded', 'false');
    hamb.setAttribute('aria-label', 'Abrir menu');
  }
  hamb.addEventListener('click', function () {
    var abrir = !menu.classList.contains('is-aberto');
    if (!abrir) return fecharMenu();
    menu.classList.add('is-aberto');
    document.body.classList.add('menu-aberto');
    hamb.setAttribute('aria-expanded', 'true');
    hamb.setAttribute('aria-label', 'Fechar menu');
  });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', fecharMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fecharMenu(); });

  /* Revelar ao rolar */
  var revelar = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) {
        if (i.isIntersecting) { i.target.classList.add('is-visto'); obs.unobserve(i.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revelar.forEach(function (el) { obs.observe(el); });
  } else {
    revelar.forEach(function (el) { el.classList.add('is-visto'); });
  }

  /* Contadores animados */
  function formatar(v, dec) {
    return v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function contar(el) {
    var alvo = parseFloat(el.dataset.contar), dec = parseInt(el.dataset.decimais || '0', 10);
    if (reduzido) { el.textContent = formatar(alvo, dec); return; }
    var dur = 1900, t0 = null;
    function passo(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = formatar(alvo * e, dec);
      if (p < 1) requestAnimationFrame(passo); else el.textContent = formatar(alvo, dec);
    }
    el.textContent = formatar(0, dec);
    requestAnimationFrame(passo);
  }
  if ('IntersectionObserver' in window) {
    var obsNum = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) {
        if (i.isIntersecting) { contar(i.target); obsNum.unobserve(i.target); }
      });
    }, { threshold: 0.6 });
    $$('[data-contar]').forEach(function (el) { obsNum.observe(el); });
  }

  /* Parallax leve nas fotos */
  var paralaxe = reduzido ? [] : $$('[data-parallax]');
  function aplicarParalaxe() {
    var vh = window.innerHeight;
    paralaxe.forEach(function (el) {
      var caixa = el.parentElement.getBoundingClientRect();
      if (caixa.bottom < -100 || caixa.top > vh + 100) return;
      var centro = caixa.top + caixa.height / 2 - vh / 2;
      var forca = parseFloat(el.dataset.parallax);
      var sobra = el.offsetHeight - caixa.height;
      var y = Math.max(-sobra, Math.min(0, -sobra / 2 - centro * forca));
      el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
    });
  }

  var agendado = false;
  function aoRolar() {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(function () { aoRolarTopo(); aplicarParalaxe(); agendado = false; });
  }
  window.addEventListener('scroll', aoRolar, { passive: true });
  window.addEventListener('resize', aoRolar);
  window.addEventListener('load', aplicarParalaxe);
  aoRolarTopo(); aplicarParalaxe();

  /* Slider de antes e depois */
  $$('.comparar').forEach(function (c) {
    var alca = $('.comparar__alca', c), arrastando = false, tocado = false;
    function definir(p) {
      p = Math.max(0, Math.min(100, p));
      c.style.setProperty('--pos', p + '%');
      alca.setAttribute('aria-valuenow', Math.round(p));
      c._pos = p;
    }
    function doEvento(e) {
      var r = c.getBoundingClientRect();
      definir((e.clientX - r.left) / r.width * 100);
    }
    c._pos = 50;
    c.addEventListener('pointerdown', function (e) {
      arrastando = true; tocado = true;
      c.setPointerCapture(e.pointerId);
      doEvento(e);
    });
    c.addEventListener('pointermove', function (e) { if (arrastando) doEvento(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) {
      c.addEventListener(n, function () { arrastando = false; });
    });
    alca.addEventListener('keydown', function (e) {
      var passo = e.shiftKey ? 10 : 4;
      if (e.key === 'ArrowLeft') { definir(c._pos - passo); e.preventDefault(); tocado = true; }
      if (e.key === 'ArrowRight') { definir(c._pos + passo); e.preventDefault(); tocado = true; }
      if (e.key === 'Home') { definir(0); e.preventDefault(); }
      if (e.key === 'End') { definir(100); e.preventDefault(); }
    });

    /* Demonstração ao entrar na tela: mostra que dá para arrastar */
    c._demo = function () {
      if (reduzido || tocado) return;
      var pontos = [50, 72, 30, 50], dur = 2400, t0 = null;
      function passo(t) {
        if (tocado) return;
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dur, 1) * (pontos.length - 1);
        var i = Math.min(Math.floor(p), pontos.length - 2), f = p - i;
        f = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        definir(pontos[i] + (pontos[i + 1] - pontos[i]) * f);
        if (p < pontos.length - 1) requestAnimationFrame(passo);
      }
      requestAnimationFrame(passo);
    };
  });
  if ('IntersectionObserver' in window) {
    var obsDemo = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) {
        if (i.isIntersecting) { setTimeout(i.target._demo, 900); obsDemo.unobserve(i.target); }
      });
    }, { threshold: 0.6 });
    $$('.comparar').forEach(function (c) { obsDemo.observe(c); });
  }

  /* Abas do antes e depois */
  var abas = $$('.aba');
  function ativarAba(aba) {
    abas.forEach(function (b) {
      var ativa = b === aba, painel = document.getElementById(b.getAttribute('aria-controls'));
      b.classList.toggle('is-ativa', ativa);
      b.setAttribute('aria-selected', ativa);
      b.tabIndex = ativa ? 0 : -1;
      painel.hidden = !ativa;
      painel.classList.toggle('is-ativo', ativa);
    });
  }
  abas.forEach(function (b, i) {
    b.addEventListener('click', function () { ativarAba(b); });
    b.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var prox = abas[(i + (e.key === 'ArrowRight' ? 1 : abas.length - 1)) % abas.length];
      ativarAba(prox); prox.focus();
    });
  });

  /* Carrossel de depoimentos */
  var trilho = $('#depoTrilho');
  if (trilho) {
    var cartoes = $$('.cartao', trilho), atual = $('#depoAtual'), total = $('#depoTotal'), pausado = false;
    total.textContent = String(cartoes.length).padStart(2, '0');
    function passoCartao() {
      return cartoes[1].offsetLeft - cartoes[0].offsetLeft;
    }
    function indice() { return Math.round(trilho.scrollLeft / passoCartao()); }
    function noFim() { return trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 8; }
    function ir(dir) {
      if (dir > 0 && noFim()) trilho.scrollTo({ left: 0, behavior: 'smooth' });
      else if (dir < 0 && trilho.scrollLeft < 8) trilho.scrollTo({ left: trilho.scrollWidth, behavior: 'smooth' });
      else trilho.scrollBy({ left: dir * passoCartao(), behavior: 'smooth' });
    }
    $('#depoProx').addEventListener('click', function () { ir(1); });
    $('#depoAnt').addEventListener('click', function () { ir(-1); });
    trilho.addEventListener('scroll', function () {
      var n = noFim() ? cartoes.length : Math.min(indice() + 1, cartoes.length);
      atual.textContent = String(n).padStart(2, '0');
    }, { passive: true });
    trilho.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { ir(1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { ir(-1); e.preventDefault(); }
    });

    var secao = $('#depoimentos'), naTela = false;
    ['pointerenter', 'focusin', 'touchstart'].forEach(function (n) {
      secao.addEventListener(n, function () { pausado = true; }, { passive: true });
    });
    ['pointerleave', 'focusout'].forEach(function (n) {
      secao.addEventListener(n, function () { pausado = false; });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (itens) { naTela = itens[0].isIntersecting; }, { threshold: 0.4 }).observe(trilho);
    }
    if (!reduzido) {
      setInterval(function () { if (naTela && !pausado && !document.hidden) ir(1); }, 5200);
    }
  }
})();
