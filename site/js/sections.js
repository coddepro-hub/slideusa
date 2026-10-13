/* SNI Brasil · comportamento de cada slide (usa window.App de app.js)
   enter(seção, fn): roda toda vez que a seção entra na tela (fn recebe a direção: 1 avançando, -1 voltando) */
(() => {
  const { gsap, CONFIG, reduced, $, $$, money, number, segmented, enter, steps, onCurrency, prepare, fit } = window.App;

  // ---------- Abertura: a frase entra (1 s, desfoque); cada "next" troca a palavra (investimentos → patrimônio →
  // moradia) e o seguinte mostra "Começar"; o próximo mergulha na capa (deck: data-exit="zoom"). "Voltar" desfaz um passo
  const opening = $('#abertura');
  const openingLogo = $('.intro__logo', opening), openingTitle = $('.intro__title', opening), openingWord = $('[data-intro-word]', opening), openingStart = $('.intro__start', opening);
  const OPENING_WORDS = ['investimentos', 'patrimônio', 'moradia'];
  window.SplitText.create(openingTitle, { type: 'words,chars', wordsClass: 'w', charsClass: 'ch' });   // palavras inteiras (não quebram no meio) e letras
  const od = reduced ? 0 : 1;
  let openingStep = 0;                                  // 0..2 = palavra à mostra; 3 = "Começar" à mostra
  function swapWord(i, dir) {
    const w0 = openingWord.offsetWidth;
    gsap.to(openingWord, {
      opacity: 0, y: -8 * dir, filter: 'blur(10px)', duration: 0.35 * od, ease: 'power1.in', overwrite: true,
      onComplete: () => {
        openingWord.textContent = OPENING_WORDS[i];
        gsap.set(openingWord, { width: 'auto' });
        const w1 = openingWord.offsetWidth;             // a largura anima: o resto da linha se reacomoda suave
        gsap.fromTo(openingWord, { width: w0, opacity: 0, y: 8 * dir, filter: 'blur(10px)' },
          { width: w1, opacity: 1, y: 0, filter: 'blur(0px)', duration: 1 * od, ease: 'power1.out', overwrite: true, clearProps: 'filter,width' });
      },
    });
  }
  enter(opening, (dir) => {
    const back = dir < 0;                               // voltando da capa: já no final
    openingStep = back ? 3 : 0;
    const w = OPENING_WORDS[back ? 2 : 0];
    if (openingWord.textContent !== w) openingWord.textContent = w;   // só troca se mudou (senão desfaz a divisão em letras)
    gsap.set(openingWord, { opacity: 1, y: 0, clearProps: 'width,filter' });
    gsap.set(openingStart, { autoAlpha: back ? 1 : 0, y: 0 });
    if (back || reduced) { gsap.set([openingLogo, openingTitle], { opacity: 1, y: 0 }); return; }
    gsap.fromTo(openingLogo, { opacity: 0, y: 8, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, ease: 'power1.out', overwrite: true, clearProps: 'filter' });
    // letra por letra: cada uma sai do desfoque em 0,5 s, uma logo depois da outra
    gsap.set(openingTitle, { opacity: 1, y: 0 });
    gsap.fromTo($$('.ch', openingTitle), { opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.5, ease: 'power1.out', stagger: 0.03, delay: 0.35, overwrite: true, clearProps: 'filter',
        onComplete: () => { openingTitle.style.transform = 'translateZ(0)'; requestAnimationFrame(() => { openingTitle.style.transform = ''; }); } });   // Safari: força repintar e some o risco que ficava
  });
  steps(opening, (dir) => {
    const s = openingStep + dir;
    if (s < 0 || s > 3) return false;                   // antes do início ou depois do "Começar": o deck troca de slide
    openingStep = s;
    if (s === 3) gsap.fromTo(openingStart, { autoAlpha: 0, y: 10, filter: 'blur(8px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1 * od, ease: 'power1.out', overwrite: true, clearProps: 'filter' });
    else if (dir < 0 && s === 2) gsap.to(openingStart, { autoAlpha: 0, y: 10, duration: 0.35 * od, ease: 'power1.in', overwrite: true });
    else swapWord(s, dir);
    return true;
  });

  // ---------- Foto de empreendimento: img/emp/<nome>.jpg ou recorte provisório ----------
  const PAGE = { w: 1920, h: 1080 };
  function projectPhoto(key, alt) {
    const item = CONFIG.portfolio.find((p) => p.photo === key);
    const img = new Image();
    img.alt = alt || item?.name || '';
    img.loading = 'lazy';
    img.src = `img/emp/${key}.jpg`;
    img.addEventListener('error', () => {
      if (!item?.crop) { img.replaceWith(Object.assign(document.createElement('div'), { className: 'card__ph', textContent: 'Inserir foto aqui' })); return; }
      const [page, x, y, w, h] = item.crop;
      const div = document.createElement('div');
      div.className = 'card__img';
      div.setAttribute('role', 'img');
      div.setAttribute('aria-label', img.alt);
      Object.assign(div.style, {
        backgroundImage: `url(img/tmp/${page}.jpg)`,
        backgroundSize: `${(PAGE.w / w) * 100}% ${(PAGE.h / h) * 100}%`,
        backgroundPosition: `${(x / (PAGE.w - w)) * 100}% ${(y / (PAGE.h - h)) * 100}%`,
      });
      img.replaceWith(div);
    }, { once: true });
    return img;
  }
  // recorte "vazado": img/emp/pop/<nome>.webp (card + prédio saindo por cima); sem o arquivo, vira a foto normal
  function popPhoto(key, alt, onFail) {
    const img = Object.assign(new Image(), { className: 'pop', alt, src: `img/emp/pop/${key}.webp` });
    img.addEventListener('error', () => { onFail?.(); img.replaceWith(projectPhoto(key, alt)); }, { once: true });
    return img;
  }

  // ---------- Trilhos horizontais (portfólio, infraestrutura) ----------
  function rail(section) {
    const track = $('.rail__track', section);
    const [prevBtn, nextBtn] = $$('.paddle', section);
    const step = () => { const c = track.children[0]; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 20) : 300; };
    const update = () => {
      prevBtn.disabled = track.scrollLeft <= 4;
      nextBtn.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
    };
    const move = (dir) => track.scrollBy({ left: dir * step(), behavior: reduced ? 'auto' : 'smooth' });
    prevBtn.addEventListener('click', () => move(-1));
    nextBtn.addEventListener('click', () => move(1));
    track.addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
    enter(section, (dir) => {
      if (dir > 0) track.scrollLeft = 0;
      if (reduced) return;
      // um card por vez: 1,3 s cada, o próximo começa 0,25 s depois; sem deslocamento lateral (os cartões vizinhos se chocavam)
      gsap.fromTo([...track.children], { opacity: 0, filter: 'blur(10px)' },
        { opacity: 1, filter: 'blur(0px)', duration: 1.3, ease: 'power2.out', stagger: 0.25, delay: 0.15, overwrite: true, clearProps: 'opacity,filter' });
    });
  }

  // Portfólio a partir do CONFIG. Card "vazado": img/emp/pop/<photo>.webp (card + prédio recortado saindo por cima);
  // se o arquivo faltar, vira card normal com a foto
  const portfolio = $('#portfolio');
  const pTrack = $('.rail__track', portfolio);
  CONFIG.portfolio.forEach((p) => {
    const li = document.createElement('li');
    li.className = 'card card--pop';
    const pop = popPhoto(p.photo, p.name, () => li.classList.remove('card--pop'));
    pop.classList.add('card__pop');
    li.append(pop);
    li.insertAdjacentHTML('beforeend', `<div class="card__text"><p class="card__kicker">${p.year}</p><h3>${p.name}</h3></div>`);
    pTrack.append(li);
  });
  rail(portfolio);
  rail($('#infraestrutura'));

  // ---------- Filme: o quadro cresce ao entrar ----------
  enter('#filme', () => {
    if (reduced) return;
    gsap.fromTo('.film .video', { scale: 0.86, borderRadius: 44 }, { scale: 1, borderRadius: 28, duration: 1.4, ease: 'power3.out', overwrite: true });
  });

  // ---------- Números: mapa-múndi; os países acendem um por um, devagar (pontos + pino → linha → bandeira) ----------
  const world = $('[data-world]');
  const worldCodes = [...new Set($$('[data-c]', world).map((el) => el.dataset.c))];   // na ordem do HTML
  let worldTimer;
  const worldOn = (c) => $$(`[data-c="${c}"]`, world).forEach((el) => el.classList.add('is-on'));
  enter('#numeros', () => {
    clearTimeout(worldTimer);
    world.classList.add('is-reset');                       // apaga tudo na hora
    $$('.is-on', world).forEach((el) => el.classList.remove('is-on'));
    void world.offsetWidth;
    world.classList.remove('is-reset');
    if (reduced) { worldCodes.forEach(worldOn); return; }
    let i = 0;
    const next = () => { worldOn(worldCodes[i++]); if (i < worldCodes.length) worldTimer = setTimeout(next, 550); };
    worldTimer = setTimeout(next, 900);                    // espera os cartões entrarem
  });

  // ---------- Trajetória: linha que se desenha + ano de fundo contando ----------
  const tlEl = $('[data-timeline]');
  const yearEl = $('[data-year]');
  const items = $$('li', tlEl);
  const prog = { p: 0 }, year = { v: 1997 };
  const drawLine = () => {
    tlEl.style.setProperty('--p', prog.p);
    items.forEach((li, i) => li.classList.toggle('is-on', prog.p >= i / (items.length - 1) - 0.001));
  };
  enter('#trajetoria', () => {
    if (reduced) { prog.p = 1; drawLine(); yearEl.textContent = '2017'; return; }
    gsap.fromTo(prog, { p: 0 }, { p: 1, duration: 3.2, ease: 'power2.inOut', onUpdate: drawLine, overwrite: true });
    gsap.fromTo(items, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.55, overwrite: true });
    gsap.fromTo(year, { v: 1997 }, { v: 2017, duration: 3.2, ease: 'power1.inOut', overwrite: true, onUpdate: () => { yearEl.textContent = Math.round(year.v); } });
  });

  // ---------- Padrão SNI: ícones desenhados a traço ----------
  $$('svg[data-draw]').forEach((svg) => {
    const sym = document.querySelector(svg.querySelector('use').getAttribute('href'));
    svg.setAttribute('viewBox', sym.getAttribute('viewBox'));
    svg.replaceChildren(...[...sym.children].map((n) => n.cloneNode(true)));
  });
  enter('#padrao', () => {
    if (reduced) return;
    const shapes = $$('svg[data-draw] path, svg[data-draw] circle, svg[data-draw] rect');
    shapes.forEach((el) => { const len = el.getTotalLength(); gsap.set(el, { strokeDasharray: len, strokeDashoffset: len }); });
    gsap.to(shapes, { strokeDashoffset: 0, duration: 1.6, ease: 'power1.inOut', stagger: 0.09, delay: 0.3, overwrite: true, clearProps: 'strokeDasharray,strokeDashoffset' });
  });

  // ---------- Câmbio: conversor entre R$, US$ e € (moeda de cada lado + inverter) ----------
  const RATE = { BRL: 1, get USD() { return CONFIG.usdRate; }, get EUR() { return CONFIG.eurRate; } };   // R$ por unidade (cotação do dia)
  const SYM = { BRL: 'R$', USD: 'US$', EUR: '€' };
  const RANGE = { BRL: [50000, 5000000, 25000], USD: [10000, 1000000, 5000], EUR: [10000, 1000000, 5000] };   // min, max, passo
  const fromIn = $('[data-conv="from"]'), toIn = $('[data-conv="to"]'), range = $('[data-conv="range"]'), swapBtn = $('[data-conv="swap"]');
  const cur = { from: 'USD', to: 'BRL' };
  let amount = 100000;                                                                    // valor no campo de cima
  const digits = (s) => +String(s).replace(/\D/g, '') || 0;
  const setFill = () => range.style.setProperty('--fill', `${((range.value - range.min) / (range.max - range.min)) * 100}%`);
  function render(src) {
    if (src !== 'none') gsap.killTweensOf(roll);                                          // digitou/arrastou: para a rolagem
    if (src !== 'from' && src !== 'none') fromIn.value = number(amount);
    if (src !== 'to' && src !== 'none') toIn.value = number(amount * RATE[cur.from] / RATE[cur.to]);
    if (src !== 'range') range.value = Math.min(range.max, Math.max(range.min, amount));
    setFill();
  }
  function setCurrencies() {
    $('[data-conv-sym="from"]').textContent = SYM[cur.from];
    $('[data-conv-sym="to"]').textContent = SYM[cur.to];
    [range.min, range.max, range.step] = RANGE[cur.from];
    segs.from.set(cur.from); segs.to.set(cur.to);
  }
  // troca de moeda: os números rolam do valor antigo ao novo, com a mesma curva da contagem de entrada do slide
  const roll = { k: 0 };
  function rollTo() {
    const prev = [digits(fromIn.value), digits(toIn.value)];
    render('none');                                                                       // slider já vai para o lugar
    const next = [amount, amount * RATE[cur.from] / RATE[cur.to]];
    if (reduced) return render();
    gsap.fromTo(roll, { k: 0 }, { k: 1, duration: 0.9, ease: 'expo.out', overwrite: true,
      onUpdate: () => { fromIn.value = number(Math.round(prev[0] + (next[0] - prev[0]) * roll.k)); toIn.value = number(Math.round(prev[1] + (next[1] - prev[1]) * roll.k)); },
      onComplete: () => render() });
  }
  function swap() {
    amount = Math.round(amount * RATE[cur.from] / RATE[cur.to]);
    [cur.from, cur.to] = [cur.to, cur.from];
    setCurrencies(); rollTo();
    if (!reduced) gsap.fromTo(swapBtn, { rotate: 0 }, { rotate: 180, duration: 0.5, ease: 'back.out(1.6)', overwrite: true });
  }
  const segs = {};
  ['from', 'to'].forEach((side) => {
    const other = side === 'from' ? 'to' : 'from';
    segs[side] = segmented($(`[data-conv-cur="${side}"]`), (btn) => {
      const c = btn.dataset.cur;
      if (c === cur[other]) return swap();                                                // escolheu a moeda do outro lado: inverte
      cur[side] = c; setCurrencies(); rollTo();
    });
  });
  fromIn.addEventListener('input', () => { amount = digits(fromIn.value); render('from'); });
  toIn.addEventListener('input', () => { amount = digits(toIn.value) * RATE[cur.to] / RATE[cur.from]; render('to'); });
  range.addEventListener('input', () => { amount = +range.value; render('range'); });
  swapBtn.addEventListener('click', swap);
  document.addEventListener('sni:rates', () => render());
  [fromIn, toIn].forEach((el) => el.addEventListener('blur', () => { el.value = number(digits(el.value)); }));
  render();
  const conv = { v: 0 };
  enter('#cambio', () => {
    if (reduced) return;
    const target = cur.from === 'BRL' ? 500000 : 100000;
    gsap.fromTo(conv, { v: 0 }, { v: target, duration: 1.6, ease: 'expo.out', delay: 0.3, overwrite: true, onUpdate: () => { amount = Math.round(conv.v / 1000) * 1000; render(); }, onComplete: () => { amount = target; render(); } });
  });

  // ---------- Valorização por cidade: barras ----------
  enter('#valorizacao', () => {
    if (reduced) return;
    gsap.fromTo('.bars__fill', { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: 'power3.out', stagger: 0.07, delay: 0.2, overwrite: true });
    gsap.fromTo('.bars__val', { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.07, delay: 0.6, overwrite: true });
  });

  // ---------- Migração: chegaram × saíram ----------
  const rows = $$('.migration li');
  const maxFlow = Math.max(...rows.flatMap((li) => [+li.dataset.in, +li.dataset.out]));
  rows.forEach((li) => { li.style.setProperty('--in', li.dataset.in / maxFlow); li.style.setProperty('--out', li.dataset.out / maxFlow); });
  enter('#migracao', () => {
    if (reduced) return;
    gsap.fromTo('.migration__bars span', { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'power3.out', stagger: 0.06, delay: 0.2, overwrite: true });
  });

  // ---------- Airbnb: pódio sobe com mola ----------
  const blocks = $$('.podium__block');
  const cities = $$('.podium__city');
  enter('#airbnb', () => {
    if (reduced) return;
    [2, 0, 1].forEach((i, k) => {
      const delay = 0.2 + k * 0.28;
      gsap.fromTo(blocks[i], { scaleY: 0 }, { scaleY: 1, duration: 1, ease: 'back.out(1.2)', delay, overwrite: true });
      gsap.fromTo(cities[i], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', delay: delay + 0.45, overwrite: true });
    });
  });

  // ---------- Empreendimentos (estilo legend.xyz): o "celular" do meio fica parado, cada passo troca só os dados ----------
  // seta/rolagem avança um empreendimento por vez (fundo alterna preto/branco); depois do último, segue o deck.
  // o gráfico não sai da tela: a curva (amostrada em N pontos) se transforma na do próximo e os valores contam até os novos
  const valor = $('#empreendimentos');
  const nav = $('.nav');
  const list = [...CONFIG.projects, CONFIG.featured].map((p) => {
    const last = p.projectionFrom ? p.years.findLastIndex((y) => y < p.projectionFrom) : p.years.length - 1; // último ano real
    const min = Math.min(...p.values) * 0.85, max = Math.max(...p.values) * 1.05;
    return { ...p, last, split: last / (p.years.length - 1), norm: p.values.map((v) => (v - min) / (max - min)) };
  });
  // curva suave (Hermite, tangentes Catmull-Rom) que passa exatamente pelos pontos, amostrada em N pontos
  const N = 90;
  const sample = (v) => Array.from({ length: N }, (_, k) => {
    const u = (k / (N - 1)) * (v.length - 1), i = Math.min(Math.floor(u), v.length - 2), f = u - i;
    const tan = (j) => { const a = Math.max(j - 1, 0), b = Math.min(j + 1, v.length - 1); return (v[b] - v[a]) / (b - a); };
    const f2 = f * f, f3 = f2 * f;
    return (2 * f3 - 3 * f2 + 1) * v[i] + (f3 - 2 * f2 + f) * tan(i) + (3 * f2 - 2 * f3) * v[i + 1] + (f3 - f2) * tan(i + 1);
  });

  const svg = $('.chart', valor), box = $('.chart-box', valor), dot = $('.chart__dot', valor);
  const [line, proj, area, scrub] = ['.chart__line', '.chart__proj', '.chart__area', '.chart__scrub'].map((s) => $(s, valor));
  const hueStops = $$('#area-hue stop', valor);
  const text = (sel, s) => { $(sel, valor).textContent = s; };
  const PAD = 14;
  let W = 1, H = 1, step = 0, scrubbing = false, morph;
  const shape = { ys: sample(list[0].norm), split: 1 };  // o que está desenhado (0 = base, 1 = topo)
  const val = { price: 0, first: 0 };
  const X = (t) => t * W, Y = (y) => PAD + (1 - y) * (H - PAD * 2);

  function draw() {
    const pts = shape.ys.map((y, k) => [X(k / (N - 1)), Y(y)]);
    const cut = shape.split * (N - 1), i = Math.min(Math.floor(cut), N - 2), f = cut - i;   // onde começa a projeção
    const at = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
    const path = (ps) => ps.map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
    hueStops[0].setAttribute('offset', shape.split);                                        // preenchimento: verde → roxo
    hueStops[1].setAttribute('offset', Math.min(1, shape.split + 0.12));                    // em 12% da largura, sutil
    line.setAttribute('d', path([...pts.slice(0, i + 1), at]));
    proj.setAttribute('d', f < 1 || i < N - 2 ? path([at, ...pts.slice(i + 1)]) : '');
    area.setAttribute('d', `${path(pts)} L${W},${H} L0,${H} Z`);
  }
  function size() {
    W = Math.max(svg.clientWidth, 1); H = Math.max(svg.clientHeight, 1);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    scrub.setAttribute('y2', H);
    $('.chart__grid', valor).innerHTML = [0.25, 0.5, 0.75].map((f) => `<line x1="0" x2="${W}" y1="${f * H}" y2="${f * H}"/>`).join('');
    draw();
  }
  function renderValues(price = val.price, first = val.first) {
    const pct = Math.round((price / first - 1) * 100), y0 = list[step].years[0];
    text('[data-valor-price]', money(price));
    text('[data-valor-delta]', price - first < 1 ? `Lançamento · ${y0}` : `+${money(price - first)} (+${pct}%) desde ${y0}`);
    text('[data-valor-from]', money(first));
    text('[data-valor-pct]', `+${Math.max(pct, 0)}%`);
  }
  // textos do empreendimento: trocados enquanto estão escondidos
  function fill(p) {
    text('[data-valor-label]', p.name);
    text('[data-valor-name]', p.name);
    text('[data-valor-range]', p.last < p.years.length - 1 ? `${p.years[0]} → ${p.years[p.last]} · projeção até ${p.years.at(-1)}` : `${p.years[0]} → ${p.years.at(-1)}`);
    text('[data-valor-from-year]', `Lançamento · ${p.years[0]}`);
    text('[data-valor-i]', String(list.indexOf(p) + 1).padStart(2, '0'));
    $('.chart__years', valor).innerHTML = p.years.map((y, i) => `<span${i > p.last ? ' class="is-proj"' : ''}>${y}</span>`).join('');
    $('[data-valor-photo]', valor).replaceChildren(popPhoto(p.photo, p.name));
    box.classList.toggle('has-proj', p.last < p.years.length - 1);
  }
  const stepsEl = $('[data-valor-steps]', valor);
  stepsEl.innerHTML = list.map((p) => `<button aria-label="${p.name}"></button>`).join('');
  const stepBtns = $$('button', stepsEl);
  text('[data-valor-n]', String(list.length).padStart(2, '0'));
  // passos pares = fundo preto, ímpares = branco (a seção vira slide--light: o deck e a barra seguem)
  function mark(i, instant) {
    const white = i % 2 === 1;
    if (instant) valor.classList.add('is-instant');
    valor.classList.toggle('slide--light', white);
    valor.classList.toggle('slide--dark', !white);
    if (instant) { void valor.offsetWidth; valor.classList.remove('is-instant'); }
    nav.classList.toggle('is-light', white);
    stepBtns.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
  }

  function goStep(i, dir = Math.sign(i - step) || 1) {
    endScrub();
    const p = list[i], d = reduced ? 0 : 1;
    step = i;
    mark(i);
    const swap = $$('[data-valor-label], [data-valor-photo], .chart__years, [data-valor-i], [data-valor-name], [data-valor-range], [data-valor-from-year]', valor);
    gsap.to(swap, {
      opacity: 0, y: -8 * dir, filter: 'blur(6px)', duration: 0.28 * d, ease: 'power1.in', overwrite: true,
      onComplete: () => {
        fill(p);
        fit(valor);                                                                         // textos novos podem ser mais longos: se passar da tela, reduz
        gsap.fromTo(swap, { opacity: 0, y: 8 * dir, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.5 * d, ease: 'power2.out', stagger: 0.03 * d, overwrite: true, clearProps: 'filter' });
      },
    });
    // curva: transforma a desenhada na nova; a projeção (tracejado) cresce ou recolhe junto
    gsap.killTweensOf(line); line.style.strokeDasharray = line.style.strokeDashoffset = '';
    const from = shape.ys.slice(), to = sample(p.norm), s0 = shape.split, m = { t: 0 };
    morph?.kill();
    morph = gsap.to(m, {
      t: 1, duration: 0.9 * d, ease: 'power2.inOut',
      onUpdate: () => { shape.ys = from.map((y, k) => y + (to[k] - y) * m.t); shape.split = s0 + (p.split - s0) * m.t; draw(); },
    });
    gsap.to(val, { price: p.values[p.last], first: p.values[0], duration: 0.9 * d, ease: 'power2.inOut', overwrite: true, onUpdate: () => { if (!scrubbing) renderValues(); } });
  }
  stepBtns.forEach((b, i) => b.addEventListener('click', (e) => { if (i !== step) goStep(i); if (e.detail > 0) b.blur(); }));
  steps(valor, (dir) => {
    const i = step + dir;
    if (i < 0 || i >= list.length) return false;
    goStep(i, dir);
    return true;
  });

  // antes de entrar (e de o slide ser medido para caber na tela): avançando começa no primeiro, voltando no último
  prepare(valor, (dir) => {
    endScrub();
    step = dir > 0 ? 0 : list.length - 1;
    const p = list[step];
    mark(step, true);
    fill(p);
    morph?.kill();
    Object.assign(shape, { ys: sample(p.norm), split: p.split });
    size();
    Object.assign(val, { price: p.values[p.last], first: p.values[0] });
    renderValues();
  });
  // entrando: a linha se desenha e o valor conta
  enter(valor, () => {
    const p = list[step];
    showHint();
    if (reduced) return;
    const len = line.getTotalLength();
    gsap.fromTo(line, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', overwrite: true, clearProps: 'strokeDasharray,strokeDashoffset' });
    gsap.fromTo([area, proj], { opacity: 0 }, { opacity: 1, duration: 1.2, delay: 0.5, overwrite: true });
    gsap.fromTo(val, { price: p.values[0] }, { price: p.values[p.last], duration: 1.6, ease: 'expo.out', overwrite: true, onUpdate: () => renderValues() });
  });

  // celular: balão de ajuda ("toque e arraste"), até a primeira vez que a pessoa toca no gráfico
  const hint = $('[data-chart-hint]', valor);
  let hintUsed = false, hintTimer;
  const hideHint = () => { hintTimer?.kill(); hint.classList.remove('is-on'); };
  function showHint() {
    hideHint();
    if (hintUsed || !matchMedia('(hover: none)').matches) return;
    hintTimer = gsap.delayedCall(reduced ? 0 : 1.8, () => hint.classList.add('is-on'));
  }
  const dismissHint = () => { hintUsed = true; hideHint(); };
  $('[data-chart-hint-close]', hint).addEventListener('click', dismissHint);
  svg.addEventListener('pointerdown', (e) => { dismissHint(); scrubAt(e); });

  // passar o mouse (ou o dedo) no gráfico mostra o valor de cada ano
  svg.addEventListener('pointermove', (e) => scrubAt(e));
  function scrubAt(e) {
    const p = list[step], n = p.years.length, r = svg.getBoundingClientRect();
    const i = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1))));
    const x = X(i / (n - 1)), y = Y(p.norm[i]);
    scrubbing = true; box.classList.add('is-scrubbing');
    scrub.setAttribute('x1', x); scrub.setAttribute('x2', x);
    Object.assign(dot.style, { left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });
    text('[data-valor-label]', `${p.name} · ${p.years[i]}${i > p.last ? ' · projeção' : ''}`);
    renderValues(p.values[i], p.values[0]);
    $$('.chart__years span', valor).forEach((s, k) => s.classList.toggle('is-on', k === i));   // ano escolhido destacado embaixo
  }
  function endScrub() {
    if (!scrubbing) return;
    scrubbing = false; box.classList.remove('is-scrubbing');
    $$('.chart__years .is-on', valor).forEach((s) => s.classList.remove('is-on'));
    text('[data-valor-label]', list[step].name); renderValues();
  }
  // mouse: some ao sair do gráfico; toque: o ano escolhido fica marcado até trocar de empreendimento ou de slide
  svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') endScrub(); });
  onCurrency(() => { if (!scrubbing) renderValues(); });
  fill(list[0]); mark(0, true); size();
  // redesenha sempre que o gráfico muda de tamanho (janela, ou o ajuste do slide no celular): senão linha, curva e bolinha desalinham
  new ResizeObserver(() => size()).observe(svg);

  // ---------- Destaque (Mares de Itapema): barras reais + projeção ----------
  const F = CONFIG.featured;
  const fBars = $('[data-feature-bars]');
  const fMax = Math.max(...F.values);
  const lastReal = F.years.findLastIndex((y) => y < F.projectionFrom);
  const nProj = F.years.length - 1 - lastReal;
  fBars.innerHTML = F.years.map((y, i) => `<li class="${i > lastReal ? 'is-proj' : ''}" style="--h:${F.values[i] / fMax}">
    <div class="proj-chart__col"><span class="proj-chart__bar"></span><span class="proj-chart__val" data-v="${F.values[i]}"></span></div>
    <span class="proj-chart__year">${y}</span></li>`).join('');
  fBars.parentElement.style.setProperty('--np', nProj);
  fBars.parentElement.style.setProperty('--nt', F.years.length);
  // símbolo da moeda em <i>: no celular ele vai para a linha de cima, para os valores vizinhos não se encostarem
  const renderVals = () => $$('.proj-chart__val', fBars).forEach((el) => { const [sym, ...rest] = money(+el.dataset.v, true).split(/\s/); el.innerHTML = `<i>${sym}</i> ${rest.join(' ')}`; });
  renderVals();
  onCurrency(renderVals);
  const growth = (i) => Math.round((F.values[i] / F.values[0] - 1) * 100);
  $('[data-feature="real"]').dataset.count = growth(lastReal);
  $('[data-feature="proj"]').dataset.count = growth(F.years.length - 1);
  $('[data-feature-real-range]').textContent = `valorização real · ${F.years[0]} → ${F.years[lastReal]}`;
  $('[data-feature-proj-range]').textContent = `projeção · até ${F.years.at(-1)}`;
  // fundos em vídeo ([data-bg-video]: Mares, The Wall Street), mais lentos; o próximo take entra em fade ANTES do atual
  // acabar (fade 1,2 s + folga, senão aparece o vídeo travando no fim)
  const BG_RATE = 0.7, BG_LEAD = 1.8;                   // LEAD em segundos reais
  $$('[data-bg-video]').forEach((box) => {
    const clips = $$('video', box);
    let on = 0;
    clips.forEach((v, i) => {
      v.defaultPlaybackRate = v.playbackRate = BG_RATE;
      v.addEventListener('timeupdate', () => {
        if (i !== on || !v.duration || (v.duration - v.currentTime) / BG_RATE > BG_LEAD) return;
        on = (i + 1) % clips.length;
        const n = clips[on];
        n.currentTime = 0; n.playbackRate = BG_RATE; n.play().catch(() => {});
        v.classList.remove('is-on'); n.classList.add('is-on');
      });
    });
  });
  enter('#mares', () => {                               // o vídeo de fundo é tocado pelo deck, já no início da transição
    if (reduced) return;
    const at = (i) => 0.35 + i * 0.12 + (i > lastReal ? 0.35 : 0);   // a projeção entra depois, com uma pausa
    $$('.proj-chart__bar', fBars).forEach((b, i) => gsap.fromTo(b, { scaleY: 0 }, { scaleY: 1, duration: 0.9, ease: 'power3.out', delay: at(i), overwrite: true }));
    $$('.proj-chart__val', fBars).forEach((v, i) => gsap.fromTo(v, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', delay: at(i) + 0.45, overwrite: true }));
    gsap.fromTo('.proj-chart__tag', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6, ease: 'back.out(2)', delay: at(lastReal + 1) + 0.2, overwrite: true });
  });

  // fotos com espaço reservado: aparecem sozinhas quando o arquivo existir
  $$('[data-photo]').forEach((fig) => {
    const img = new Image();
    img.alt = fig.dataset.alt || '';
    img.addEventListener('load', () => $('.video__ph', fig)?.replaceWith(img));
    img.src = fig.dataset.photo;
  });

  // ---------- Alargamento: etapas em sequência ----------
  let stepsTl;
  enter('#alargamento', () => {
    if (reduced) return;
    // fase (~4 s): os itens entram com o ícone cinza; a linha desce e cada ícone acende quando ela chega
    const items = $$('#alargamento .steps li'), marks = items.map((li) => $('.steps__mark', li));
    const lit = (i) => () => { items[i].classList.remove('is-off'); gsap.fromTo(marks[i], { scale: 0.8 }, { scale: 1, duration: 0.6, ease: 'back.out(3)', overwrite: true }); };
    items.forEach((li) => li.classList.add('is-off'));
    stepsTl?.kill();
    const tl = stepsTl = gsap.timeline();
    tl.set(items, { '--p': 0 })
      .fromTo(items, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.15, clearProps: 'transform' }, 0.3)
      .call(lit(0), null, 1.1);
    items.slice(0, -1).forEach((li, i) => tl.to(li, { '--p': 1, duration: 1.1, ease: 'power1.inOut' }, 1.3 + i * 1.3).call(lit(i + 1), null, 2.4 + i * 1.3));
  });

  // ---------- Mapa: pinos estilo Apple Maps ----------
  const canvas = $('.map__canvas');
  const card = $('.map__card');
  const pins = CONFIG.pins.map((p) => {
    const b = document.createElement('button');
    b.className = `pin${p.label ? ` pin--${p.label}` : ''}`;
    b.dataset.cat = p.cat;
    b.style.left = `${p.x}%`; b.style.top = `${p.y}%`;
    b.setAttribute('aria-label', p.name);
    b.innerHTML = `<span class="pin__in"><span class="pin__dot"><svg><use href="#i-${p.icon}"/></svg></span><span class="pin__label">${p.name}</span></span>`;
    b.addEventListener('click', () => activatePin(CONFIG.pins.indexOf(p)));
    canvas.append(b);
    return b;
  });
  function activatePin(i) {
    pins.forEach((b, k) => b.classList.toggle('is-active', k === i));
    const p = CONFIG.pins[i];
    card.hidden = false;
    card.style.setProperty('--c', getComputedStyle(pins[i]).getPropertyValue('--c'));
    $('use', card).setAttribute('href', `#i-${p.icon}`);
    $('[data-map-name]', card).textContent = p.name;
    $('[data-map-text]', card).textContent = p.text;
    if (!reduced) gsap.fromTo(card, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.6)', overwrite: true });
    // no celular o mapa rola: mantém o pino ativo à vista
    const left = (p.x / 100) * canvas.offsetWidth - mapVp.clientWidth / 2;
    if (mapVp.scrollWidth > mapVp.clientWidth) mapVp.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
  }
  // faixa com pinos (topo e altura, 0..1): o CSS recorta o mapa nela
  const ys = CONFIG.pins.map((p) => p.y / 100);
  $('[data-map]').style.setProperty('--y0', Math.min(...ys));
  $('[data-map]').style.setProperty('--band', Math.max(...ys) - Math.min(...ys));
  // no celular o mapa rola de lado: abre centralizado na baía, onde estão os pinos
  const mapVp = $('.map__viewport');
  const centerMap = () => { if (mapVp.scrollWidth > mapVp.clientWidth) mapVp.scrollLeft = canvas.offsetWidth * 0.42 - mapVp.clientWidth / 2; };
  centerMap();
  addEventListener('resize', centerMap);
  enter('#mapa', () => {
    if (reduced) return;
    gsap.fromTo('.map__frame', { '--open': '12%' }, { '--open': '0%', duration: 1.2, ease: 'power2.out', overwrite: true });   // abre para as laterais
    gsap.fromTo(pins, { opacity: 0, y: -26, scale: 0.6 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(2)', stagger: 0.07, delay: 0.3, overwrite: true });
  });

  // ---------- Imprensa: a mão levanta o celular; cada seta/rolagem troca a matéria na tela ----------
  // só depois da última matéria o deck segue (voltando, começa pela última)
  const press = $('#imprensa');
  const shots = $$('.press__screen img', press);
  const pressTicks = $('[data-press-ticks]', press);
  pressTicks.innerHTML = shots.map((s) => `<button aria-label="${s.dataset.source}"></button>`).join('');
  const pressBtns = $$('button', pressTicks);
  const pressText = $$('[data-press-i], [data-press-source], [data-press-title]', press);
  $('[data-press-n]', press).textContent = String(shots.length).padStart(2, '0');
  let shot = 0;
  function pressFill(i) {
    $('[data-press-i]', press).textContent = String(i + 1).padStart(2, '0');
    $('[data-press-source]', press).textContent = shots[i].dataset.source;
    $('[data-press-title]', press).textContent = shots[i].alt;
    pressBtns.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    shots.forEach((el, k) => el.classList.toggle('is-on', k === i));   // a atual fica por cima
  }
  function showShot(i, dir = Math.sign(i - shot) || 1) {
    const s = shots[i], d = reduced ? 0 : 1;
    shot = i;
    pressFill(i);
    // a nova matéria entra por cima da anterior (sobe um pouco, de desfocada a nítida); depois a anterior some
    gsap.fromTo(s, { opacity: 0, y: 14 * dir, filter: 'blur(6px)' }, {
      opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6 * d, ease: 'power2.out', overwrite: true, clearProps: 'filter',
      onComplete: () => { if (shots[shot] === s) shots.forEach((el) => { if (el !== s) gsap.set(el, { opacity: 0 }); }); },
    });
    gsap.fromTo(pressText, { opacity: 0, y: 8 * dir, filter: 'blur(4px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.5 * d, ease: 'power2.out', stagger: 0.04 * d, overwrite: true, clearProps: 'filter' });
  }
  // entrada: vídeo do giro (palma para baixo → vira → levanta). A foto e a tela ficam escondidas até o fim;
  // no último quadro (igual à foto) a foto assume e a tela acende com a matéria
  const pressVideo = $('.press__video', press), pressLift = $('.press__lift', press);
  const pressExtras = [$('.press__count', press), pressTicks];   // contador e tracinhos: aparecem quando a tela acende
  let intro = false;
  function introEnd() {
    if (!intro) return;
    intro = false;
    pressVideo.pause();
    gsap.to(pressLift, { opacity: 1, duration: 0.35, ease: 'power1.out', overwrite: true });
    gsap.to(pressVideo, { opacity: 0, duration: 0.2, delay: 0.35, overwrite: true });
    gsap.to(pressExtras, { opacity: 1, duration: 0.5, delay: 0.2, overwrite: true });
    showShot(shot, 1);
  }
  pressVideo.addEventListener('ended', introEnd);
  pressVideo.addEventListener('error', introEnd);   // sem o vídeo: a mão aparece direto, já levantada
  pressBtns.forEach((b, i) => b.addEventListener('click', (e) => { if (intro) introEnd(); if (i !== shot) showShot(i); if (e.detail > 0) b.blur(); }));
  steps(press, (dir) => {
    if (intro && dir > 0) { introEnd(); return true; }   // seta durante o giro: pula para o fim dele
    const i = shot + dir;
    if (i < 0 || i >= shots.length) return false;
    showShot(i, dir);
    return true;
  });
  enter(press, (dir) => {
    shot = dir > 0 ? 0 : shots.length - 1;
    pressFill(shot);
    // voltando do slide seguinte (ou sem animações): já levantada, na última matéria
    intro = dir > 0 && !reduced;
    gsap.set(pressLift, { opacity: intro ? 0 : 1 });
    gsap.set(pressVideo, { opacity: intro ? 1 : 0 });
    shots.forEach((el, k) => gsap.set(el, { opacity: !intro && k === shot ? 1 : 0, y: 0 }));
    gsap.set(pressExtras, { opacity: 1 });
    if (!intro) return;
    gsap.set([...pressText, ...pressExtras], { opacity: 0 });   // tudo da matéria aparece junto com a tela
    pressVideo.currentTime = 0;
    pressVideo.play().catch(introEnd);
  });
  pressFill(0);

  // ---------- Famosos: avatares com mola ----------
  const people = $$('.people li');
  enter('#famosos', () => {
    if (reduced) return;
    gsap.fromTo(people, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.8)', stagger: 0.07, delay: 0.25, overwrite: true });
  });

  // ---------- Neymar / Nadal: nome gigante desliza por trás ----------
  // overwrite 'auto': o nome também faz a entrada padrão do deck (opacidade, desfoque) ao mesmo tempo
  $$('.showcase').forEach((sec) => enter(sec, (dir) => {
    if (reduced) return;
    gsap.fromTo($('.showcase__name', sec), { xPercent: 12 * dir }, { xPercent: 0, duration: 2.2, ease: 'power3.out', overwrite: 'auto' });
  }));

  // ---------- Contato: links do CONFIG (vazio = esconde) ----------
  $$('[data-contact]').forEach((a) => {
    const url = CONFIG.contacts[a.dataset.contact];
    if (url) a.href = url; else a.hidden = true;
  });
  // ---------- Créditos: "Sites e aplicativos" digitado letra por letra a cada entrada ----------
  const typed = $('#creditos [data-type]');
  if (typed) {
    const full = typed.dataset.type, pen = { n: 0 };
    const write = () => { typed.textContent = full.slice(0, Math.round(pen.n)); };
    pen.n = full.length; write();
    const line = typed.parentElement;
    line.classList.add('is-done');                                                        // sem digitação (movimento reduzido): sem cursor
    prepare('#creditos', () => { if (!reduced) { gsap.killTweensOf(pen); pen.n = 0; write(); line.classList.remove('is-done'); } });   // já entra vazio, com o cursor
    enter('#creditos', () => {
      if (!reduced) gsap.fromTo(pen, { n: 0 }, { n: full.length, duration: full.length * 0.075, ease: 'none', delay: 0.9, overwrite: true, onUpdate: write,
        onComplete: () => gsap.delayedCall(0.5, () => line.classList.add('is-done')) });   // meio segundo depois da última letra, o cursor some
    });
  }
})();


// Quem somos (celular): botões e pontinhos do carrossel de cards
(() => {
  const nav = document.querySelector('[data-pillars-nav]'), track = document.querySelector('#sni .pillars');
  if (!nav || !track) return;
  const cards = [...track.children], dots = nav.querySelector('.pillars-nav__dots'), prev = nav.querySelector('[data-pillars-prev]'), next = nav.querySelector('[data-pillars-next]');
  cards.forEach(() => dots.append(document.createElement('i')));
  const cur = () => Math.min(cards.length - 1, Math.round(track.scrollLeft / (cards[1].offsetLeft - cards[0].offsetLeft)));
  const sync = () => { const i = cur(); [...dots.children].forEach((d, k) => d.classList.toggle('is-on', k === i)); prev.disabled = i === 0; next.disabled = i === cards.length - 1; };
  const to = (i) => track.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: 'smooth' });
  prev.addEventListener('click', () => to(Math.max(0, cur() - 1)));
  next.addEventListener('click', () => to(Math.min(cards.length - 1, cur() + 1)));
  track.addEventListener('scroll', sync, { passive: true });
  sync();
})();
