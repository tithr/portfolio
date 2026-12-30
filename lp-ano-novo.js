/* Ano novo na abertura: fogos no céu, confete, um cordão de luzes douradas e o ano pendurado nele.
   Aparece sozinho de 26 de dezembro a 6 de janeiro. ?festa=1 força, ?festa=0 desliga.
   Os desenhos ficam em window.nevyFesta, porque a imagem do story (lp-story.js) usa os mesmos. */
(function () {
  var now = new Date(), m = now.getMonth(), d = now.getDate();
  var YEAR = String(now.getFullYear() + (m === 11 ? 1 : 0));
  var FIRE = ['#ffd27a', '#8fb0ff', '#fff0cf', '#ff9ec4', '#ffbe5c'], PAPER = ['#ffd27a', '#f4f6ff', '#7f9dff', '#ff9ec4', '#e8b04a'], WARM = ['#ffd27a', '#fff0cf', '#ffc158'];
  function random(seed) { seed = Math.floor(seed) % 2147483646 + 1; return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }

  // um fogo aberto. life vai de 0 (estourou) a 1 (apagou); a mesma semente dá sempre o mesmo desenho
  function burst(ctx, x, y, R, color, seed, life, alpha) {
    var rnd = random(seed), n = R > 90 ? 46 : 34, open = 1 - Math.pow(1 - life, 3), tail = Math.max(0, open - .16 - life * .3), fade = Math.pow(1 - life, 1.1) * alpha;
    if (fade <= 0) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, R * .9); g.addColorStop(0, rgba(color, .38 * fade)); g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2);
    ctx.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var a = (i + rnd() * .7) / n * 6.283, k = R * (i % 3 ? .82 + rnd() * .18 : .45 + rnd() * .16), blink = .6 + .4 * Math.sin(life * 34 + i * 2.1), cx = Math.cos(a) * k, cy = Math.sin(a) * k;
      var hx = x + cx * open, hy = y + cy * open + R * .3 * life * life, tx = x + cx * tail, ty = y + cy * tail + R * .16 * life * life;
      ctx.globalAlpha = fade * .9; ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, R * .014); ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.globalAlpha = fade * blink; ctx.fillStyle = i % 2 ? '#fff' : color; ctx.beginPath(); ctx.arc(hx, hy, Math.max(1.1, R * .018), 0, 6.3); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function paper(ctx, x, y, s, rot, flip, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, flip); ctx.fillStyle = color; ctx.fillRect(-s * .5, -s * .3, s, s * .6); ctx.restore();
  }

  // confete parado na borda de cima de um aparelho: { x, y, w, r }, com a curva dos cantos
  function rest(ctx, D, seed, end) {
    var rnd = random(seed), n = 15, s = D.w * .032;
    for (var i = 0; i < n; i++) {
      var u = .07 + (i + rnd() * .8) / n * .86, x = D.x + u * D.w, e = Math.min(x - D.x, D.x + D.w - x), q = Math.max(0, D.r - e), y = D.y + D.r - Math.sqrt(Math.max(0, D.r * D.r - q * q));
      var rot = (rnd() - .5) * .7, k = s * (.75 + rnd() * .5), c = PAPER[Math.floor(rnd() * PAPER.length)];
      if (end && x > end - 3) continue;
      paper(ctx, x, y - k * .24, k, rot, .8, c);
    }
  }

  function globe(ctx, x, y, s, color, lit) {
    var y1 = y + 7 * s, R = 22 * s, g = ctx.createRadialGradient(x, y1, 0, x, y1, R);
    g.addColorStop(0, rgba(color, .7 * lit)); g.addColorStop(.3, rgba(color, .24 * lit)); g.addColorStop(1, rgba(color, 0)); ctx.fillStyle = g; ctx.fillRect(x - R, y1 - R, R * 2, R * 2);
    ctx.fillStyle = '#0b1030'; ctx.fillRect(x - 1.6 * s, y - 1 * s, 3.2 * s, 4 * s);
    ctx.fillStyle = '#4a4330'; ctx.beginPath(); ctx.arc(x, y1, 4 * s, 0, 6.3); ctx.fill();
    ctx.globalAlpha = lit; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y1, 4 * s, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - s, y1 - s, 1.7 * s, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
  }

  // um número dourado pendurado no fio, em (x, y)
  function digit(ctx, ch, x, y, size, rot, shine) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(255,225,160,.75)'; ctx.lineWidth = Math.max(1, size * .035); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, size * .3); ctx.stroke();
    ctx.font = '800 ' + size + 'px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    var g = ctx.createLinearGradient(-size * .3, size * .2, size * .3, size);
    g.addColorStop(0, '#fff3cf'); g.addColorStop(Math.max(.05, Math.min(.9, shine)), '#ffd978'); g.addColorStop(1, '#c98a2b');
    ctx.shadowColor = 'rgba(255,196,92,.55)'; ctx.shadowBlur = size * .45; ctx.fillStyle = g; ctx.fillText(ch, 0, size * .98);
    ctx.shadowBlur = 0; ctx.fillText(ch, 0, size * .98); ctx.restore();
  }

  window.nevyFesta = { on: false, year: YEAR, fire: FIRE, paper: PAPER, warm: WARM, random: random, drawBurst: burst, drawPaper: paper, drawRest: rest, drawGlobe: globe, drawDigit: digit };

  var main = document.querySelector('.lp main'), hero = document.querySelector('.lp-hero'), nav = document.querySelector('.nav');
  if (!main || !hero || !nav) return;
  var forced = new URLSearchParams(location.search).get('festa');
  if (forced === '0' || (forced !== '1' && !((m === 11 && d >= 26) || (m === 0 && d <= 6)))) return;
  window.nevyFesta.on = true;

  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = document.createElement('canvas');
  canvas.className = 'lp-festa';
  canvas.setAttribute('aria-hidden', 'true');
  main.insertBefore(canvas, main.firstChild);
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, wireY = 0, swags = 2, sag = 30, big = false, bulbs = [], digits = [], phones = [], bits = [], fires = [], next = .4, side = 0;
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  // altura do fio em x: cada barriga é uma parábola presa nas pontas
  function wire(x) { var u = (x / (W / swags)) % 1; return wireY + sag * 4 * u * (1 - u); }
  function newBit(any) { var z = Math.random(); return { x: rnd(0, W), y: any ? rnd(wireY, H) : wireY - rnd(0, 60), z: z, s: 4 + z * 4.5, v: 24 + z * 34, r: rnd(0, 6.28), vr: rnd(-1.6, 1.6), p: rnd(0, 6.28), f: rnd(1.6, 4), c: PAPER[Math.floor(Math.random() * PAPER.length)] }; }

  function layout() {
    var width = main.offsetWidth, mr = main.getBoundingClientRect(), k = width / mr.width; // o body tem zoom: tudo volta para px de layout
    var top = nav.getBoundingClientRect().height * k - (mr.top + scrollY) * k, y0 = Math.min(0, top);
    W = width; H = Math.round((hero.getBoundingClientRect().bottom - mr.top) * k - y0 + 60); wireY = top - y0; big = W > 900;
    canvas.style.top = y0 + 'px'; canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    swags = big ? 4 : 2; sag = big ? 34 : 24;

    // o ano fica alinhado com o começo do texto
    var left = (hero.querySelector('.lp-hero-copy').getBoundingClientRect().left - mr.left) * k, size = big ? 38 : 27, gap = size * .86;
    digits = YEAR.split('').map(function (c, i) { return { c: c, x: left + size * .32 + i * gap, size: size }; });
    var from = digits[0].x - size * .6, to = digits[3].x + size * .6;
    bulbs = [];
    var per = Math.round(W / swags / (big ? 40 : 30));
    for (var i = 0; i < per * swags; i++) { var x = (i + .5) * W / (per * swags); if (x < from || x > to) bulbs.push({ x: x, c: WARM[i % 3], p: rnd(0, 6.28), s: rnd(.5, 1.1) }); }

    phones = ['.lp-front', '.lp-back'].map(function (sel) {
      var r = hero.querySelector(sel).getBoundingClientRect(), w = r.width * k;
      return { x: (r.left - mr.left) * k, y: (r.top - mr.top) * k - y0, w: w, h: r.height * k, r: w * .15 };
    });
    var count = Math.round(Math.min(64, W * H / 15000));
    while (bits.length < count) bits.push(newBit(true));
    bits.length = count;
  }

  // fogos e confete passam por trás dos celulares
  function clipPhones(fn) {
    ctx.save(); phones.forEach(function (P) { ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.roundRect(P.x, P.y, P.w, P.h, P.r); ctx.clip('evenodd'); }); fn(); ctx.restore();
  }

  function launch(t) {
    side = (side + 1) % 3;
    var x, y, R, a = 1;
    if (big) { // quase sempre no lado dos celulares; de vez em quando, mais fraco, atrás do texto
      if (side) { x = rnd(W * .56, W * .97); y = rnd(wireY + 90, phones[1].y + 6); R = rnd(90, 150); }
      else { x = rnd(W * .06, W * .5); y = rnd(wireY + 90, H * .4); R = rnd(70, 110); a = .5; }
    } else if (side) { x = rnd(W * .1, W * .95); y = rnd(wireY + 70, wireY + 300); R = rnd(60, 92); a = .55; }
    else { x = rnd(W * .08, W * .42); y = phones[1].y - rnd(20, 70); R = rnd(55, 80); a = .85; }
    fires.push({ x: x, y: y, R: R, a: a, c: FIRE[Math.floor(Math.random() * FIRE.length)], seed: rnd(1, 1e6), t: t, up: .75, dur: rnd(1.7, 2.3), from: Math.min(H, y + rnd(200, 320)) });
  }

  function drawFire(f, t) {
    var e = t - f.t;
    if (e < f.up) { // o rastro subindo
      var u = e / f.up, p = 1 - Math.pow(1 - u, 2), y = f.from + (f.y - f.from) * p, L = 46 * (1 - u) + 6, g = ctx.createLinearGradient(0, y, 0, y + L);
      g.addColorStop(0, rgba(f.c, .8 * f.a)); g.addColorStop(1, rgba(f.c, 0)); ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(f.x, y); ctx.lineTo(f.x, y + L); ctx.stroke();
    } else burst(ctx, f.x, f.y, f.R, f.c, f.seed, Math.min(1, (e - f.up) / f.dur), f.a);
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    clipPhones(function () {
      if (still) { // sem movimento: três fogos abertos
        (big ? [[.66, 120, 120, 0, 1], [.94, 170, 100, 1, 1], [.44, 100, 70, 3, .5]] : [[.84, 90, 74, 0, .55], [.3, phones[1].y - wireY - 40, 64, 1, .8]]).forEach(function (b, i) { burst(ctx, b[0] * W, wireY + b[1], b[2], FIRE[b[3]], 40 + i, .42, b[4]); });
      } else fires.forEach(function (f) { drawFire(f, t); });
      bits.forEach(function (b) {
        ctx.globalAlpha = (.35 + b.z * .5) * Math.max(0, Math.min(1, (b.y - wireY) / 60)) * Math.max(0, Math.min(1, (H - b.y) / 160));
        paper(ctx, b.x, b.y, b.s, b.r, Math.cos(t * b.f + b.p), b.c);
      });
      ctx.globalAlpha = 1;
    });
    rest(ctx, phones[1], 11, phones[0].x); rest(ctx, phones[0], 23);

    ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(8,12,34,.75)'; ctx.beginPath();
    for (var x = 0; x <= W; x += 6) x ? ctx.lineTo(x, wire(x)) : ctx.moveTo(0, wire(0));
    ctx.lineTo(W, wire(W - .01)); ctx.stroke();
    bulbs.forEach(function (b) { // acendem do centro para as pontas e depois respiram
      var on = still ? 1 : Math.max(0, Math.min(1, (t - .4 - Math.abs(b.x / W - .5) * 2.4) / .3));
      globe(ctx, b.x, wire(b.x), 1, b.c, on * (still ? 1 : .78 + .22 * Math.sin(t * b.s * 1.6 + b.p)));
    });
    digits.forEach(function (g, i) { digit(ctx, g.c, g.x, wire(g.x), g.size, still ? 0 : Math.sin(t * 1.1 + i * .7) * .07, still ? .4 : .45 + .35 * Math.sin(t * .8 - i * .5)); });
  }

  function step(dt, t) {
    if (t > next) { launch(t); next = t + rnd(.8, 1.6); }
    fires = fires.filter(function (f) { return t - f.t < f.up + f.dur; });
    var wind = Math.sin(t * .2) * 8;
    for (var i = 0; i < bits.length; i++) {
      var b = bits[i]; b.y += b.v * dt; b.x += (wind + Math.sin(t * b.f * .5 + b.p) * 14) * dt; b.r += b.vr * dt;
      if (b.y > H || b.x < -20 || b.x > W + 20) bits[i] = newBit(false);
    }
  }

  function relayout() { layout(); if (still) draw(0); }
  layout();
  requestAnimationFrame(function () { canvas.classList.add('on'); });
  if (still) draw(0);
  var width = innerWidth;
  addEventListener('resize', function () { if (innerWidth !== width) { width = innerWidth; relayout(); } });
  addEventListener('load', relayout);
  if (document.fonts && document.fonts.load) document.fonts.load('800 40px Manrope').then(relayout, function () {});
  if ('ResizeObserver' in window) new ResizeObserver(relayout).observe(hero); // troca de idioma muda a altura
  if (still) return;

  var visible = true, last = 0, clock = 0;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);
  (function loop(ts) {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) { last = 0; return; }
    if (last && ts - last < 15) return;
    var dt = last ? Math.min(.05, (ts - last) / 1000) : 0;
    last = ts; clock += dt;
    step(dt, clock); draw(clock);
  })(0);
})();
