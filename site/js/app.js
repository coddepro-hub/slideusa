/* SNI Brasil · núcleo
   deck de apresentação (uma seção por vez, transição com GSAP) · moeda · contadores · controles com mola · vídeos */
(() => {
  clearTimeout(window.__failsafe);
  const { gsap, SplitText, CONFIG } = window;
  gsap.registerPlugin(SplitText);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 900px)').matches;
  // caixas (cartões com fundo ou cantos redondos): no Safari o desfoque (filter) cria um risco de cor duro na borda; elas entram só com opacidade/movimento
  const boxy = (el) => { const c = getComputedStyle(el); return parseFloat(c.borderTopLeftRadius) > 0 || c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none'; };
  const blurry = (els) => els.filter((el) => !boxy(el));
  // cubic-bezier(x1, y1, x2, y2) como função de ease do GSAP (Newton no eixo x)
  const bezier = (x1, y1, x2, y2) => (t) => {
    const f = (u, a, b) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3;
    let u = t;
    for (let i = 0; i < 8; i++) {
      const dx = 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u;
      if (Math.abs(dx) < 1e-6) break;
      u -= (f(u, x1, x2) - t) / dx;
    }
    return f(u, y1, y2);
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ===== Moeda =====
  let currency = 'BRL';
  const currencyListeners = [];
  const money = (brl, compact = false) => new Intl.NumberFormat('pt-BR', {
    style: 'currency', currency, maximumFractionDigits: compact ? 1 : 0,
    ...(compact && { notation: 'compact' }),
  }).format(currency === 'USD' ? brl / CONFIG.usdRate : brl);
  const number = (n, digits = 0) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);
  function showRate() {
    const rateText = number(CONFIG.usdRate, 2);
    $$('[data-rate]').forEach((el) => { el.textContent = `R$ ${rateText} por US$ 1`; });
    $$('[data-rate-big]').forEach((el) => { el.textContent = `R$ ${rateText}`; });
    $$('[data-rate-date]').forEach((el) => { el.textContent = CONFIG.usdRateDate; });
  }
  showRate();
  // cotação do dia: busca ao abrir; sem internet, fica a última salva (ou a do config.js)
  fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL', { cache: 'no-store' })
    .then((r) => r.json())
    .then(({ USDBRL: u, EURBRL: e }) => {
      const rates = { usdRate: +u.bid, eurRate: +e.bid, usdRateDate: u.create_date.slice(0, 10).split('-').reverse().join('/') };
      if (!(rates.usdRate > 0 && rates.eurRate > 0)) return;
      Object.assign(CONFIG, rates);
      try { localStorage.setItem('sni-rates', JSON.stringify(rates)); } catch (err) { /* sem acesso ao armazenamento */ }
      showRate();
      currencyListeners.forEach((fn) => fn(currency));                     // valores em US$ se refazem com a cotação nova
      document.dispatchEvent(new Event('sni:rates'));
    })
    .catch(() => {});

  // ===== Segmented control (pílula com mola, como no iOS) =====
  function segmented(root, onChange) {
    const pill = $('.segmented__pill', root);
    const buttons = $$('button', root);
    const place = (btn, animate) => {
      const to = { x: btn.offsetLeft, width: btn.offsetWidth };
      if (animate && !reduced) gsap.to(pill, { ...to, duration: 0.5, ease: 'back.out(1.3)', overwrite: true });
      else gsap.set(pill, to);
    };
    const current = () => buttons.find((b) => b.getAttribute('aria-checked') === 'true') || buttons[0];
    const select = (btn) => {
      if (btn === current()) return;
      buttons.forEach((b) => b.setAttribute('aria-checked', String(b === btn)));
      place(btn, true);
      onChange?.(btn, buttons.indexOf(btn));
    };
    // clique de mouse solta o foco: senão as setas do passador trocariam a opção em vez de avançar o slide
    buttons.forEach((b) => b.addEventListener('click', (e) => { select(b); if (e.detail > 0) b.blur(); }));
    root.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); e.stopPropagation();
      const i = buttons.indexOf(current());
      const next = buttons[(i + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length];
      next.focus(); select(next);
    });
    document.fonts.ready.then(() => place(current(), false));
    addEventListener('resize', () => place(current(), false));
    // troca a opção por código, sem disparar onChange
    return { set: (value) => { const btn = buttons.find((b) => Object.values(b.dataset).includes(value)); buttons.forEach((b) => b.setAttribute('aria-checked', String(b === btn))); place(btn, true); } };
  }

  segmented($('[data-currency-toggle]'), (btn) => {
    currency = btn.dataset.currency;
    currencyListeners.forEach((fn) => fn(currency));
  });

  // ===== Títulos: divididos em palavras (a entrada é feita pelo deck) =====
  // ficam inteiros (ignore) e animam com "top", por serem inline: o trecho em degradê (degradê contínuo)
  // e os .nobr ("nº 1"), que não podem quebrar de linha — o SplitText separa até no &nbsp;
  const units = new Map();
  $$('[data-split]').forEach((el) => {
    SplitText.create(el, { type: 'words', wordsClass: 'word', ignore: '.text-intelligence, .nobr' });
    units.set(el, $$('.word, .text-intelligence, .nobr', el));
    el.style.visibility = 'visible';
  });

  // ===== Contadores: contam do zero toda vez que a seção entra =====
  function renderCount(el) {
    const v = el._v ?? +el.dataset.count;
    if (el.dataset.money) { el.textContent = money(v, el.dataset.money === 'compact'); return; }
    // arredonda para cima: a desaceleração final não fica presa em "599" antes do "600"
    el.textContent = `${el.dataset.prefix || ''}${number(Math.ceil(v - 1e-6) || 0)}${el.dataset.suffix || ''}`;   // || 0: sem "-0"
  }
  $$('[data-count]').forEach(renderCount);
  currencyListeners.push(() => $$('[data-count][data-money]').forEach(renderCount));
  const countUp = (slide) => $$('[data-count]', slide).forEach((el) => {
    const target = +el.dataset.count, state = { v: 0 };
    el._tw?.kill();
    if (reduced) { el._v = target; renderCount(el); return; }
    el._tw = gsap.to(state, {
      v: target, duration: 2.2, ease: 'expo.out', delay: 0.2,
      onUpdate: () => { el._v = state.v; renderCount(el); },
      onComplete: () => { el._v = target; renderCount(el); },
    });
  });

  // valores fixos em dinheiro (ex.: VGV): só trocam de moeda; em US$ o texto é mais longo
  const renderStatic = (el) => {
    el.textContent = money(+el.dataset.moneyStatic, true);
    el.parentElement.classList.toggle('is-long', currency === 'USD');
  };
  $$('[data-money-static]').forEach(renderStatic);
  currencyListeners.push(() => $$('[data-money-static]').forEach(renderStatic));

  // ===== Deck: uma seção por vez (roda do mouse, setas, passador, toque, pontos e links) =====
  // troca: os elementos da seção atual saem (sobem, encolhem, desfocam) → o fundo da próxima aparece
  // → os elementos dela entram (de baixo, desfocados) e o título entra palavra por palavra. Voltando, tudo espelha.
  document.documentElement.classList.add('deck');
  const nav = $('.nav');
  const slides = $$('.slide');
  const hooks = new Map();                                              // seção → entradas de sections.js
  const preps = new Map();                                              // seção → preparo do conteúdo, antes de medir/ajustar à tela
  const topMost = (s, sel) => $$(sel, s).filter((el) => !el.parentElement.closest(sel));
  const dots = $('.dots');
  slides.forEach((s, i) => dots.insertAdjacentHTML('beforeend', `<button aria-label="${i + 1}. ${s.dataset.title}" title="${s.dataset.title}"></button>`));
  const dotButtons = [...dots.children];
  gsap.set(slides, { autoAlpha: 0 });

  let cur = -1, tl = null;
  // Celular: um slide nunca rola. Se o conteúdo passar da altura, reduz tudo (zoom nos blocos do slide) até caber.
  const mq = matchMedia('(max-width: 900px)');
  // quanto os blocos no fluxo (sem os decorativos absolutos, que podem estar animando) passam da altura do slide
  const flowKids = (s) => [...s.children].filter((c) => !['absolute', 'fixed'].includes(getComputedStyle(c).position));
  const overflow = (s, kids) => Math.max(0, ...kids.map((c) => c.getBoundingClientRect().bottom)) - s.getBoundingClientRect().top + s.scrollTop
    + parseFloat(getComputedStyle(s).paddingBottom) - s.clientHeight;
  function fitSlide(s) {
    if (s.hasAttribute('data-nofit')) return;
    const kids = flowKids(s);
    kids.forEach((c) => { c.style.zoom = ''; });
    s.style.paddingBottom = '';
    if (!mq.matches) return;
    const over = () => s.scrollHeight - s.clientHeight;
    if (over() > 0) s.style.paddingBottom = 'var(--fit-pb, 16px)';   // o padding de baixo também conta na rolagem
    let z = 1;
    for (let k = 0; k < 14 && over() > 0; k++) {
      z = Math.max(0.45, z * (s.clientHeight / s.scrollHeight) * 0.97);
      kids.forEach((c) => { c.style.zoom = z.toFixed(3); });
      if (z <= 0.45) break;
    }
    // a redução em passos passa um pouco do ponto: devolve o maior zoom que ainda cabe
    if (z < 1) {
      let lo = z, hi = Math.min(1, z / 0.85);
      for (let k = 0; k < 6; k++) {
        const m = (lo + hi) / 2;
        kids.forEach((c) => { c.style.zoom = m.toFixed(3); });
        if (over() > 0) hi = m; else lo = m;
      }
      kids.forEach((c) => { c.style.zoom = lo.toFixed(3); });
    }
  }
  addEventListener('resize', () => slides[cur] && fitSlide(slides[cur]));
  function show(i, dir = Math.sign(i - cur) || 1) {
    if (i < 0 || i >= slides.length || i === cur) return;
    tl?.progress(1);                                                    // passador rápido: conclui a troca anterior na hora
    (preps.get(slides[i]) || []).forEach((fn) => fn(dir));
    fitSlide(slides[i]);
    const from = slides[cur], to = slides[i], d = reduced ? 0 : 1;
    cur = i;
    nav.classList.toggle('is-light', to.classList.contains('slide--light'));
    dotButtons.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    history.replaceState(null, '', `#${to.id}`);
    to.scrollTop = dir > 0 ? 0 : to.scrollHeight;

    // entrada: tudo começa escondido, antes do fundo aparecer.
    // grupos marcados com data-stagger (cards) entram um por vez, depois do texto, com movimento sutil
    const all = topMost(to, '[data-reveal]');
    const seq = all.filter((b) => b.parentElement.closest('[data-stagger]'));
    const blocks = all.filter((b) => !seq.includes(b));
    const words = topMost(to, '[data-split]').flatMap((h) => units.get(h) || []);
    // data-enter="focus": surge no lugar, só com escala e desfoque (sem subir)
    gsap.set(blocks, to.dataset.enter === 'focus' ? { opacity: 0, y: 0, scale: 0.92 } : { opacity: 0, y: 70 * dir, scale: 1 + 0.04 * dir });
    gsap.set(blurry(blocks), { filter: to.dataset.enter === 'focus' ? 'blur(24px)' : 'blur(14px)' });
    if (seq.length) gsap.set(seq, { opacity: 0, y: 24 * dir });
    gsap.set(blurry(seq), { filter: 'blur(6px)' });
    words.forEach((w) => gsap.set(w, w.classList.contains('word')
      ? { opacity: 0, yPercent: 45 * dir, filter: 'blur(14px)' }
      : { opacity: 0, top: `${0.45 * dir}em`, filter: 'blur(14px)' }));
    // data-enter="card": avançando, a seção sobe como um cartão menor que a tela e, ao chegar ao topo, cresce até
    // ocupar tudo (a de trás fica parada embaixo); voltando, o mesmo ao contrário
    const cardIn = from && dir > 0 && to.dataset.enter === 'card';
    const cardOut = from && dir < 0 && from.dataset.enter === 'card';
    // o recorte é montado à mão a cada quadro: o navegador abrevia "inset(0% 0% 0% 0%)" e o GSAP misturaria números errados
    const clip = { top: 0, side: 0, r: 0 };                             // topo e laterais recolhidos (%), cantos (px)
    const paint = (el) => () => { el.style.clipPath = `inset(${clip.top}% ${clip.side}% 0% ${clip.side}% round ${clip.r}px)`; };
    // data-exit="zoom" (abertura): avançando, a tela mergulha dentro da tinta preta do texto [data-zoom-focus] (o
    // conteúdo [data-zoom] cresce em volta desse ponto) e o fundo termina na cor da próxima seção (a capa, preta,
    // aparece por cima sem emenda); voltando para ela, o reverso: sai de dentro da letra
    const zoomOut = from && dir > 0 && from.dataset.exit === 'zoom';
    const zoomIn = from && dir < 0 && to.dataset.exit === 'zoom';
    const scatter = from && dir > 0 && from.dataset.exit === 'scatter';   // cada item sai para o canto mais próximo
    // ponto de tinta: centro do traço mais grosso do texto (desenhado num canvas com a mesma fonte, distância até a
    // borda da letra); é ali que a lupa entra, então a tela só escurece, nunca clareia
    const inkPoint = (el) => {
      const cs = getComputedStyle(el), r = el.getBoundingClientRect(), fs = parseFloat(cs.fontSize), S = 3, t = el.textContent;
      const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const font = () => { g.font = `${cs.fontWeight} ${fs * S}px ${cs.fontFamily}`; g.letterSpacing = `${(parseFloat(cs.letterSpacing) || 0) * S}px`; };
      font(); const m = g.measureText(t), A = m.fontBoundingBoxAscent;
      const W = Math.ceil(m.width) + 4, H = Math.ceil(A + m.fontBoundingBoxDescent) + 4;
      g.canvas.width = W; g.canvas.height = H; font(); g.fillText(t, 2, 2 + A);
      const px = g.getImageData(0, 0, W, H).data, D = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) D[i] = px[i * 4 + 3] > 200 ? 1e9 : 0;
      for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (D[i]) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - W] + 1, D[i - W - 1] + 1.41, D[i - W + 1] + 1.41); }
      let best = 0, bi = 0;
      for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; if (D[i]) { D[i] = Math.min(D[i], D[i + 1] + 1, D[i + W] + 1, D[i + W + 1] + 1.41, D[i + W - 1] + 1.41); if (D[i] > best) { best = D[i]; bi = i; } } }
      const lh = parseFloat(cs.lineHeight) || fs * 1.2, base = r.top + (lh - (A + m.fontBoundingBoxDescent) / S) / 2 + A / S;
      return { x: r.left + ((bi % W) - 2) / S, y: base + (Math.floor(bi / W) - 2 - A) / S, r: best / S };
    };
    // origem da escala = ponto de tinta; k = escala em que a tinta cobre a tela; dx/dy levam esse ponto ao centro da
    // tela durante o mergulho (no celular a palavra fica fora do centro e o zoom parecia ir para o canto)
    // force3D: false = transformação 2D; no Safari a camada 3D vira uma imagem ampliada (texto pixelizado no mergulho)
    const zoomAim = (s) => {
      const z = $('[data-zoom]', s), f = $('[data-zoom-focus]', s);
      gsap.set(z, { scale: 1, x: 0, y: 0 });
      if (!f) return [z, 120, 0, 0];
      const zr = z.getBoundingClientRect(), p = inkPoint(f);
      gsap.set(z, { transformOrigin: `${p.x - zr.left}px ${p.y - zr.top}px` });
      const far = Math.hypot(Math.max(p.x, innerWidth - p.x), Math.max(p.y, innerHeight - p.y));
      return [z, Math.ceil(far / Math.max(p.r - 0.5, 1) * 1.1), innerWidth / 2 - p.x, innerHeight / 2 - p.y];
    };
    document.documentElement.classList.toggle('is-clean', 'clean' in to.dataset);   // sem barra e pontos
    gsap.set(to, { zIndex: cardOut ? 1 : 2 });

    // vídeo de fundo ([data-bg-video]) já roda durante a entrada; os da seção que sai só pausam quando ela some
    if (!reduced) $$('[data-bg-video] video.is-on', to).forEach((v) => v.play().catch(() => {}));
    tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: from ? 0 : 0.3 * d,
      onComplete: () => { from && $$('video', from).forEach((v) => v.pause()); if (overflow(to, flowKids(to)) > 0) fitSlide(to); } });   // as entradas podem ter mudado o conteúdo (gráficos): se passou da tela, reajusta
    if (from) {
      gsap.set(from, { zIndex: cardOut ? 2 : 1 });
      if (cardIn) tl.set(from, { autoAlpha: 0, zIndex: 0 }, 1.5 * d);
      else if (cardOut) {
        const p = paint(from);
        tl.to(clip, { side: 3, r: 44, duration: 0.55 * d, ease: 'power2.inOut', onUpdate: p }, 0)
          .to(clip, { top: 100, duration: 0.8 * d, ease: 'power2.in', onUpdate: p }, 0.45 * d)
          .set(from, { autoAlpha: 0, zIndex: 0, clearProps: 'clipPath' });
      } else if (scatter) {
        const out = topMost(from, '[data-reveal], [data-split]');
        // cada item sai para o lado em que está; os que estão no meio da tela (no celular, quase todos: blocos de largura inteira)
        // saem para lados sorteados, metade para cada lado, para não irem todos juntos na mesma direção
        const far = (d, size) => (Math.abs(d) < size * 0.12 ? 0 : Math.sign(d));
        const aim = out.map((el) => { const r = el.getBoundingClientRect(); return [far(r.left + r.width / 2 - innerWidth / 2, innerWidth), far(r.top + r.height / 2 - innerHeight / 2, innerHeight)]; });
        const mid = aim.filter((a) => !a[0]), first = Math.random() < 0.5 ? -1 : 1;
        mid.map((a, k) => [Math.random(), k % 2 ? first : -first]).sort((x, y) => x[0] - y[0]).forEach(([, side], k) => { mid[k][0] = side; });
        aim.forEach((a) => { if (!a[1]) a[1] = Math.random() < 0.5 ? -1 : 1; });
        tl.to(out, { x: (k) => aim[k][0] * innerWidth * 0.7, y: (k) => aim[k][1] * innerHeight * 0.7, scale: 1.8, opacity: 0, filter: 'blur(28px)', duration: 1 * d, ease: 'power3.in', stagger: 0.05 * d }, 0)   // cresce e desfoca enquanto sai
          .set(from, { autoAlpha: 0, zIndex: 0 }, 1.4 * d)
          .set(out, { x: 0, y: 0, scale: 1, opacity: 1, clearProps: 'filter' });   // volta ao normal já escondida
      } else if (zoomOut) {
        const [z, k, dx, dy] = zoomAim(from);
        const zt = mobile ? 0.85 : 1.4;                                                                                // celular: mais rápido, com curva bezier
        tl.to(z, { scale: k, x: dx, y: dy, force3D: false, duration: zt * d, ease: mobile ? bezier(0.7, 0, 0.84, 0) : 'power4.in' }, 0)   // devagar e depois de uma vez, para dentro da letra até a tinta cobrir a tela
          .set(from, { autoAlpha: 0, zIndex: 0 }, (zt + 0.05) * d)
          .set(z, { scale: 1, x: 0, y: 0 });                                                          // volta ao normal já escondida
      } else {
        const out = topMost(from, '[data-reveal], [data-split]');
        tl.to(out, { opacity: 0, y: -50 * dir, scale: 1 - 0.04 * dir, duration: 0.45 * d, ease: 'power1.in', delay: (i) => i * 0.03 * d }, 0)
          .to(blurry(out), { filter: 'blur(12px)', duration: 0.45 * d, ease: 'power1.in', delay: (i, el) => out.indexOf(el) * 0.03 * d }, 0)
          .set(from, { autoAlpha: 0, zIndex: 0 }, Math.max(0.75, 0.45 + 0.03 * out.length) * d)
          .set(out, { opacity: 1, y: 0, scale: 1, clearProps: 'filter' });   // volta ao normal já escondida
      }
    }
    const t0 = !from ? 0 : cardIn ? 0.35 * d : zoomOut ? (mobile ? 0.75 : 1.3) * d : scatter ? 0.75 * d : 0.2 * d;   // zoom: a capa entra quando a tela já é só tinta preta
    if (cardIn) {
      const p = paint(to);
      Object.assign(clip, { top: 100, side: 3, r: 44 }); p();           // já recortado antes de aparecer
      tl.set(to, { autoAlpha: 1 }, 0)
        .to(clip, { top: 0, duration: 0.9 * d, ease: 'power3.out', onUpdate: p }, 0)
        .to(clip, { side: 0, r: 0, duration: 0.6 * d, ease: 'power2.inOut', onUpdate: p }, 0.9 * d)
        .set(to, { clearProps: 'clipPath' });
    } else if (cardOut) tl.set(to, { autoAlpha: 1 }, 0);
    else tl.to(to, { autoAlpha: 1, duration: 0.55 * d, ease: 'power1.inOut' }, t0);
    tl.call(() => { (hooks.get(to) || []).forEach((fn) => fn(dir)); countUp(to); }, null, t0 + 0.1 * d);
    if (zoomIn) {                                                       // voltando para a abertura: sai de dentro da letra
      const [z, k, dx, dy] = zoomAim(to);
      tl.fromTo(z, { scale: k, x: dx, y: dy }, { scale: 1, x: 0, y: 0, force3D: false, duration: 1.4 * d, ease: 'power4.out' }, t0);
      return;
    }
    tl.to(blocks, { opacity: 1, y: 0, scale: 1, duration: d, delay: (i) => i * 0.07 * d }, t0 + 0.15 * d)
      .to(blurry(blocks), { filter: 'blur(0px)', duration: d, delay: (i, el) => blocks.indexOf(el) * 0.07 * d, clearProps: 'filter' }, t0 + 0.15 * d)
      .to(words, { opacity: 1, yPercent: 0, top: 0, filter: 'blur(0px)', duration: 1.05 * d, stagger: 0.045 * d, clearProps: 'filter' }, t0 + 0.2 * d);
    // carrossel do celular (Quem somos): só o primeiro cartão aparece na tela, então entram juntos e cedo, no ritmo do resto
    const fast = mobile && seq[0]?.parentElement.matches('.pillars'), step = (fast ? 0.08 : 0.28) * d, at = (fast ? 0.25 : 0.7) * d;
    if (seq.length) tl.to(seq, { opacity: 1, y: 0, duration: (fast ? 0.7 : 0.9) * d, ease: 'power2.out', delay: (i) => i * step }, t0 + at)
      .to(blurry(seq), { filter: 'blur(0px)', duration: 0.9 * d, ease: 'power2.out', delay: (i, el) => seq.indexOf(el) * step, clearProps: 'filter' }, t0 + at);
  }
  const go = (i) => show(Math.max(0, Math.min(slides.length - 1, i)));
  // seta/rolagem/toque: uma seção com passos internos (App.steps) consome o avanço até acabar os passos
  const steppers = new Map();                                           // seção → fn(dir): true se trocou de passo
  const advance = (dir) => { if (!steppers.get(slides[cur])?.(dir)) go(cur + dir); };

  // seção maior que a tela (celular): rola por dentro antes de trocar.
  // durante a transição, não: os elementos deslocados "esticam" a seção por um instante
  const canScroll = (s, dir) => !tl?.isActive() && (dir > 0 ? s.scrollHeight - s.clientHeight - s.scrollTop > 2 : s.scrollTop > 2);

  // teclado / passador
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t.closest?.('input, textarea, select, [contenteditable="true"]')) return;
    if ((e.key === ' ' || e.key === 'Enter') && t.closest?.('button, a')) return;
    if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); go(e.key === 'Home' ? 0 : slides.length - 1); return; }
    const dir = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const s = slides[cur];
    if (canScroll(s, dir)) s.scrollBy({ top: dir * s.clientHeight * 0.8, behavior: reduced ? 'auto' : 'smooth' });
    else advance(dir);
  });

  // roda / trackpad: um gesto = uma seção (a inércia do trackpad não pula várias)
  let wheelAcc = 0, wheelLock = false, wheelEnd;
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;   // zoom ou gesto lateral (trilhos)
    const dir = Math.sign(e.deltaY);
    clearTimeout(wheelEnd);
    wheelEnd = setTimeout(() => { wheelLock = false; wheelAcc = 0; }, 200);
    if (canScroll(slides[cur], dir)) { wheelLock = true; return; }
    e.preventDefault();
    if (wheelLock) return;
    wheelAcc += e.deltaY;
    if (Math.abs(wheelAcc) < 40) return;
    wheelLock = true;
    advance(dir);
  }, { passive: false });

  // toque: arrastar para cima/baixo troca de seção quando já está no fim/início dela
  let touch = null;
  addEventListener('touchstart', (e) => {
    const p = e.touches[0], s = slides[cur];
    touch = { x: p.clientX, y: p.clientY, top: !canScroll(s, -1), bottom: !canScroll(s, 1) };
  }, { passive: true });
  addEventListener('touchend', (e) => {
    if (!touch) return;
    const p = e.changedTouches[0], dx = p.clientX - touch.x, dy = p.clientY - touch.y;
    if (Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx)) {
      if (dy < 0 && touch.bottom) advance(1);
      else if (dy > 0 && touch.top) advance(-1);
    }
    touch = null;
  }, { passive: true });

  // iPhone em modo de pouca energia só deixa o vídeo começar a partir de um toque: se a página foi recarregada já neste slide
  // (sem toque nenhum), o fundo fica parado na capa; o primeiro toque em qualquer lugar da tela o inicia
  const startBg = () => { if (!reduced && slides[cur]) $$('[data-bg-video] video.is-on', slides[cur]).forEach((v) => v.paused && v.play().catch(() => {})); };
  addEventListener('touchend', startBg, { passive: true });
  addEventListener('click', startBg);

  // pontos laterais e links internos (#sni, #filme…)
  dotButtons.forEach((b, i) => b.addEventListener('click', () => go(i)));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    const i = a ? slides.findIndex((s) => `#${s.id}` === a.getAttribute('href')) : -1;
    if (i >= 0) { e.preventDefault(); go(i); }
  });
  // começa na seção do endereço (#mapa…) e segue o endereço se ele for trocado à mão; espera sections.js registrar as entradas
  const fromHash = () => slides.findIndex((s) => `#${s.id}` === location.hash);
  addEventListener('DOMContentLoaded', () => show(Math.max(0, fromHash())));
  addEventListener('hashchange', () => go(Math.max(0, fromHash())));

  // ===== Vídeos: sem arquivo = "Inserir o vídeo aqui"; com arquivo, o clique abre em destaque =====
  // destaque: o próprio vídeo sai da caixa e cresce até o centro da tela, o fundo desfoca.
  // fecha com ×, clique fora, Esc, seta/passador (não troca de slide) ou quando o vídeo termina; espaço pausa.
  const playIcon = '<svg><use href="#i-play"/></svg>';
  const shade = Object.assign(document.createElement('div'), { className: 'lightbox' });
  const stage = Object.assign(document.createElement('div'), { className: 'lightbox__stage' });
  const closeBtn = Object.assign(document.createElement('button'), { className: 'lightbox__close glass', innerHTML: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>' });
  closeBtn.setAttribute('aria-label', 'Fechar vídeo');
  stage.setAttribute('role', 'dialog');
  stage.setAttribute('aria-modal', 'true');
  stage.append(closeBtn);
  document.body.append(shade, stage);
  let open = null;
  const d = reduced ? 0 : 1;
  const rectOf = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };
  const radiusOf = (el) => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 28;
  const fit = (v) => {                                                  // maior tamanho que cabe, na proporção do vídeo
    const b = open?.box.getBoundingClientRect();                         // sem os dados do vídeo ainda (iPhone): usa a proporção da caixa
    const ar = v.videoWidth / v.videoHeight || (b ? b.width / b.height : 16 / 9);
    let w = innerWidth * 0.9, h = w / ar;
    if (h > innerHeight * 0.84) { h = innerHeight * 0.84; w = h * ar; }
    return { left: (innerWidth - w) / 2, top: (innerHeight - h) / 2, width: w, height: h };
  };
  function openVideo(box, v, btn, viaMouse) {
    if (open) return;
    open = { box, v, btn, viaMouse };
    gsap.set(stage, { ...rectOf(box), borderRadius: radiusOf(box), autoAlpha: 1 });
    stage.prepend(v);
    gsap.to(shade, { autoAlpha: 1, duration: 0.6 * d, ease: 'power2.out' });
    gsap.to(stage, { ...fit(v), borderRadius: 22, duration: 0.8 * d, ease: 'power3.inOut', onComplete: () => { v.controls = true; v.play(); } });
    if (!v.videoWidth) v.addEventListener('loadedmetadata', () => open?.v === v && gsap.to(stage, { ...fit(v), duration: 0.4 * d, ease: 'power2.out', overwrite: 'auto' }), { once: true });   // ajusta à proporção real quando ela chegar
    // foco no × só quando ele aparece (escondido não recebe foco)
    gsap.fromTo(closeBtn, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.4 * d, delay: 0.6 * d, ease: 'back.out(2)', onComplete: () => closeBtn.focus({ preventScroll: true }) });
  }
  function closeVideo() {
    if (!open) return;
    const { box, v, btn, viaMouse } = open;
    open = null;
    v.pause();
    v.controls = false;
    gsap.to(closeBtn, { autoAlpha: 0, duration: 0.2 * d, overwrite: true });
    gsap.to(shade, { autoAlpha: 0, duration: 0.6 * d, ease: 'power2.inOut' });
    gsap.to(stage, {
      ...rectOf(box), borderRadius: radiusOf(box), duration: 0.7 * d, ease: 'power3.inOut',
      // foco volta ao play só para quem abriu pelo teclado (aberto com o mouse, nada de anel azul na tela)
      onComplete: () => { box.prepend(v); gsap.set(stage, { autoAlpha: 0 }); if (viaMouse) document.activeElement.blur(); else btn.focus({ preventScroll: true }); },
    });
  }
  shade.addEventListener('click', closeVideo);
  closeBtn.addEventListener('click', closeVideo);
  addEventListener('resize', () => open && gsap.set(stage, fit(open.v)));
  // com o vídeo aberto, teclado/roda/toque não chegam ao deck (fase de captura)
  addEventListener('keydown', (e) => {
    if (!open) return;
    const toggle = e.key === ' ', closeKey = ['Escape', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'PageDown', 'PageUp'].includes(e.key);
    if (!toggle && !closeKey) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (closeKey) closeVideo(); else if (open.v.paused) open.v.play(); else open.v.pause();
  }, true);
  addEventListener('wheel', (e) => { if (open) { e.preventDefault(); e.stopImmediatePropagation(); } }, { capture: true, passive: false });
  addEventListener('touchend', (e) => { if (open) e.stopImmediatePropagation(); }, true);

  function initVideo(box) {
    const src = box.dataset.video;
    const label = box.dataset.label || 'Vídeo';
    box.innerHTML = `<div class="video__ph"><span class="video__play glass">${playIcon}</span><strong>Inserir o vídeo aqui</strong><small>${src}</small></div>`;
    const v = document.createElement('video');
    v.preload = 'metadata'; v.playsInline = true; v.src = src;
    if (box.dataset.poster) v.poster = box.dataset.poster;
    v.setAttribute('aria-label', label);
    const ready = () => {
      const btn = document.createElement('button');
      btn.className = 'video__play glass';
      btn.setAttribute('aria-label', `Reproduzir: ${label}`);
      btn.innerHTML = playIcon;
      box.replaceChildren(v, btn);
      box.classList.add('is-ready');
      box.addEventListener('click', (e) => { if (v.parentElement === box) openVideo(box, v, btn, e.detail > 0); });
      v.addEventListener('ended', closeVideo);
    };
    // com capa: pronto na hora (o iPhone não carrega nada do vídeo antes do toque, então não mostraria quadro nenhum)
    if (box.dataset.poster) ready();
    else v.addEventListener('loadedmetadata', ready, { once: true });
  }
  $$('[data-video]').forEach(initVideo);

  window.App = {
    gsap, CONFIG, reduced, $, $$, money, number, segmented,
    onCurrency: (fn) => currencyListeners.push(fn),
    enter: (target, fn) => {
      const slide = (typeof target === 'string' ? $(target) : target).closest('.slide');
      hooks.set(slide, [...(hooks.get(slide) || []), fn]);
    },
    steps: (slide, fn) => steppers.set(slide, fn),
    prepare: (target, fn) => {
      const slide = (typeof target === 'string' ? $(target) : target).closest('.slide');
      preps.set(slide, [...(preps.get(slide) || []), fn]);
    },
    fit: (s) => { if (s.scrollHeight > s.clientHeight) fitSlide(s); },   // conteúdo mudou e passou da tela: reduz até caber
  };
})();
