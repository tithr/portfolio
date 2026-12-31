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
    // todos os riscos num traço só, e as pontas em dois grupos que piscam alternados
    var heads = [[], []];
    ctx.lineCap = 'round'; ctx.globalAlpha = fade * .9; ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, R * .014); ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var a = (i + rnd() * .7) / n * 6.283, k = R * (i % 3 ? .82 + rnd() * .18 : .45 + rnd() * .16), cx = Math.cos(a) * k, cy = Math.sin(a) * k;
      var hx = x + cx * open, hy = y + cy * open + R * .3 * life * life;
      ctx.moveTo(x + cx * tail, y + cy * tail + R * .16 * life * life); ctx.lineTo(hx, hy); heads[i % 2].push(hx, hy);
    }
    ctx.stroke();
    var dot = Math.max(1.1, R * .018);
    heads.forEach(function (h, j) {
      ctx.globalAlpha = fade * (.7 + .3 * Math.sin(life * 34 + j * 3.1)); ctx.fillStyle = j ? '#fff' : color; ctx.beginPath();
      for (var q = 0; q < h.length; q += 2) { ctx.moveTo(h[q] + dot, h[q + 1]); ctx.arc(h[q], h[q + 1], dot, 0, 6.3); }
      ctx.fill();
    });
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
  // duas camadas: o céu (fogos e confete) e, por cima, só a faixa do cordão. O que não se mexe é desenhado uma vez
  function layer() { var c = document.createElement('canvas'); c.className = 'lp-festa'; c.setAttribute('aria-hidden', 'true'); main.insertBefore(c, main.firstChild); return c; }
  var strip = layer(), sky = layer(), sx = strip.getContext('2d'), ctx = sky.getContext('2d');
  var W = 0, H = 0, SH = 0, top = 0, dpr = 1, sdpr = 1, swags = 2, sag = 30, big = false, bulbs = [], digits = [], phones = [], bits = [], fires = [], next = .4, side = 0, wireArt = null, restArt = null, globes = [], pile = [], loose = [], scale = 1, sv = 0, slow = 0, at = 0, awake = 0;
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  // altura do fio em x: cada barriga é uma parábola presa nas pontas. y = 0 é a base da barra
  function wire(x) { var u = (x / (W / swags)) % 1; return sag * 4 * u * (1 - u); }
  function newBit(any) { var z = Math.random(), P = !any && Math.random() < .68 && phones[Math.random() < .65 ? 0 : 1]; return { x: P ? rnd(P.x, P.x + P.w) : rnd(0, W), y: any ? rnd(0, H) : -rnd(0, 60), z: z, s: 4 + z * 4.5, v: 72 + z * 78, r: rnd(0, 6.28), vr: rnd(-2.8, 2.8), vx: 0, vy: 90, p: rnd(0, 6.28), f: rnd(1.6, 4), c: PAPER[Math.floor(Math.random() * PAPER.length)] }; }
  function art(w, h, k, paint) { var c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); var g = c.getContext('2d'); g.scale(k, k); paint(g); return c; }
  function size(c, h, k) { c.style.top = top + 'px'; c.style.width = W + 'px'; c.style.height = h + 'px'; c.width = Math.round(W * k); c.height = Math.round(h * k); c.getContext('2d').setTransform(k, 0, 0, k, 0, 0); }

  function layout() {
    var mr = main.getBoundingClientRect(), k = main.offsetWidth / mr.width, native = window.devicePixelRatio || 1; // o body tem zoom: tudo volta para px de layout
    top = nav.getBoundingClientRect().height * k - (mr.top + scrollY) * k;
    scale = k; W = main.offsetWidth; H = Math.round((hero.getBoundingClientRect().bottom - mr.top) * k - top + 60); big = W > 900;
    swags = big ? 4 : 2; sag = big ? 34 : 24; SH = big ? 100 : 76;
    dpr = Math.min(native, 1.5); sdpr = Math.min(native, 2);
    size(sky, H, dpr); size(strip, SH, sdpr);

    // o ano fica alinhado com o começo do texto
    var left = (hero.querySelector('.lp-hero-copy').getBoundingClientRect().left - mr.left) * k, fs = big ? 38 : 27, gap = fs * .86;
    digits = YEAR.split('').map(function (c, i) { return { x: left + fs * .32 + i * gap, size: fs, art: art(fs * 2, fs * 2, sdpr, function (g) { digit(g, c, fs, 4, fs, 0, .45); }) }; });
    var from = digits[0].x - fs * .6, to = digits[3].x + fs * .6, per = Math.round(W / swags / (big ? 40 : 30));
    bulbs = [];
    for (var i = 0; i < per * swags; i++) { var x = (i + .5) * W / (per * swags); if (x < from || x > to) bulbs.push({ x: x, y: wire(x), c: i % 3, p: rnd(0, 6.28), s: rnd(.5, 1.1) }); }
    globes = WARM.map(function (c) { return [0, 1].map(function (lit) { return art(48, 48, sdpr, function (g) { globe(g, 24, 17, 1, c, lit); }); }); });
    wireArt = art(W, SH, sdpr, function (g) {
      g.lineWidth = 1.4; g.strokeStyle = 'rgba(8,12,34,.75)'; g.beginPath();
      for (var x = 0; x <= W; x += 6) x ? g.lineTo(x, wire(x)) : g.moveTo(0, 0);
      g.lineTo(W, wire(W - .01)); g.stroke();
      bulbs.forEach(function (b) { g.drawImage(globes[b.c][0], b.x - 24, b.y - 17, 48, 48); });
    });

    phones = ['.lp-front', '.lp-back'].map(function (sel) {
      var r = hero.querySelector(sel).getBoundingClientRect(), w = r.width * k;
      return { x: (r.left - mr.left) * k, y: (r.top - mr.top) * k - top, w: w, h: r.height * k, r: w * .15 };
    });
    phones.forEach(function (P) { P.heap = new Float32Array(Math.ceil(P.w / 5) + 1); });
    pile.forEach(function (q) { var h = phones[q.at].heap; if (q.bin < h.length) h[q.bin] += q.up; });
    var y0 = Math.min(phones[0].y, phones[1].y) - 14;
    restArt = { y: y0, h: Math.abs(phones[0].y - phones[1].y) + 60 };
    restArt.c = art(W, restArt.h, sdpr, function (g) { g.translate(0, -y0); rest(g, phones[1], 11, phones[0].x); rest(g, phones[0], 23); });
    var count = W < 700 ? 60 : Math.round(Math.min(95, W * H / 10500)); // no celular a tela é menor, mas o montinho precisa aparecer
    while (bits.length < count) bits.push(newBit(true));
    bits.length = count;
  }

  // o confete que cai em cima de um celular fica ali, vai fazendo um montinho e some aos poucos
  function edge(P, dx) { var e = Math.min(dx, P.w - dx), q = Math.max(0, P.r - e); return P.r - Math.sqrt(Math.max(0, P.r * P.r - q * q)); }
  function land(b, before, t) {
    for (var i = 0; i < 2; i++) {
      var P = phones[i], dx = b.x - P.x;
      if (dx < P.w * .06 || dx > P.w * .94 || (i && b.x > phones[0].x - 4)) continue;
      var bin = Math.round(dx / 5), top = P.y + edge(P, dx) - P.heap[bin];
      if (before > top || b.y < top) continue;
      for (var k = 0; k < 3; k++) { // escorrega para o lado mais baixo
        var l = bin > 1 ? P.heap[bin - 1] : 99, r = bin < P.heap.length - 2 ? P.heap[bin + 1] : 99, low = Math.min(l, r);
        if (P.heap[bin] - low < 1.5) break;
        bin += l < r ? -1 : 1;
      }
      if (P.heap[bin] > 18) return true;
      var s = b.s * 1.05, up = s * .42; dx = Math.max(P.w * .05, Math.min(P.w * .95, bin * 5 + rnd(-2, 2)));
      pile.push({ at: i, bin: bin, base: P.heap[bin], dx: dx, dy: edge(P, dx) - P.heap[bin] - s * .24, up: up, s: s, r: b.r % 3.14, to: rnd(-.4, .4), f: Math.cos(t * b.f + b.p), c: b.c, t: t, z: b.z, life: b.life > 7 ? b.life : rnd(35, 60) });
      P.heap[bin] += up; return true;
    }
    return false;
  }
  function drawPile(t) {
    pile.forEach(function (q) {
      var P = phones[q.at], u = Math.min(1, (t - q.t) / .3), end = Math.max(0, Math.min(1, (q.life - (t - q.t)) / 6));
      ctx.globalAlpha = end; paper(ctx, P.x + q.dx, P.y + q.dy, q.s, q.r + (q.to - q.r) * u, q.f + (.8 - q.f) * u, q.c);
    });
    ctx.globalAlpha = 1;
  }

  function launch(t) {
    side = (side + 1) % 3;
    var x, y, R, a = 1;
    if (big) { // quase sempre no lado dos celulares; de vez em quando, mais fraco, atrás do texto
      if (side) { x = rnd(W * .56, W * .97); y = rnd(90, phones[1].y + 6); R = rnd(90, 150); }
      else { x = rnd(W * .06, W * .5); y = rnd(90, H * .4); R = rnd(70, 110); a = .5; }
    } else if (side) { x = rnd(W * .1, W * .95); y = rnd(70, 300); R = rnd(60, 92); a = .55; }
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

  function drawSky(t) {
    ctx.clearRect(0, 0, W, H);
    if (still) { // sem movimento: três fogos abertos
      (big ? [[.66, 120, 120, 0, 1], [.94, 170, 100, 1, 1], [.44, 100, 70, 3, .5]] : [[.84, 90, 74, 0, .55], [.3, phones[1].y - 40, 64, 1, .8]]).forEach(function (b, i) { burst(ctx, b[0] * W, b[1], b[2], FIRE[b[3]], 40 + i, .42, b[4]); });
    } else fires.forEach(function (f) { drawFire(f, t); });
    bits.concat(loose).forEach(function (b) {
      ctx.globalAlpha = (.35 + b.z * .5) * Math.max(0, Math.min(1, b.y / 60)) * Math.max(0, Math.min(1, (H - b.y) / 160));
      if (ctx.globalAlpha > 0) paper(ctx, b.x, b.y, b.s, b.r, Math.cos(t * b.f + b.p), b.c);
    });
    // fogos e confete passam por trás dos celulares
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000'; ctx.beginPath();
    phones.forEach(function (P) { ctx.roundRect(P.x, P.y, P.w, P.h, P.r); }); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    if (still) ctx.drawImage(restArt.c, 0, restArt.y, W, restArt.c.height / sdpr); else drawPile(t);
  }
  function drawStrip(t) {
    sx.clearRect(0, 0, W, SH); sx.drawImage(wireArt, 0, 0, W, wireArt.height / sdpr);
    bulbs.forEach(function (b) { // acendem do centro para as pontas e depois respiram
      var on = still ? 1 : Math.max(0, Math.min(1, (t - .4 - Math.abs(b.x / W - .5) * 2.4) / .3));
      sx.globalAlpha = on * (still ? 1 : .78 + .22 * Math.sin(t * b.s * 1.6 + b.p));
      if (sx.globalAlpha > 0) sx.drawImage(globes[b.c][1], b.x - 24, b.y - 17, 48, 48);
    });
    sx.globalAlpha = 1;
    digits.forEach(function (g, i) { sx.save(); sx.translate(g.x, wire(g.x)); if (!still) sx.rotate(Math.sin(t * 1.1 + i * .7) * .07); sx.drawImage(g.art, -g.size, -4, g.size * 2, g.size * 2); sx.restore(); });
  }

  function step(dt, t) {
    if (t > next) { launch(t); next = t + rnd(.8, 1.6); }
    fires = fires.filter(function (f) { return t - f.t < f.up + f.dur; });
    pile = pile.filter(function (q) { var keep = t - q.t < q.life; if (!keep) { var h = phones[q.at].heap; h[q.bin] = Math.max(0, h[q.bin] - q.up); } return keep; });
    scroll(dt); shake(dt, t);
    var wind = Math.sin(t * .2) * 8;
    for (var i = 0; i < bits.length; i++) if (move(bits[i], dt, t, wind)) bits[i] = newBit(false);
    loose = loose.filter(function (b) { return !move(b, dt, t, wind); });
  }
  // física da rolagem: o ar não acompanha a página, então o papel fica para trás e depois volta a cair
  function scroll(dt) {
    var y = scrollY * scale, v = dt ? Math.max(-2600, Math.min(2600, (y - at) / dt)) : 0; at = y;
    sv += (v - sv) * Math.min(1, dt * 18); slow += (sv - slow) * Math.min(1, dt * 5);
    if (Math.abs(sv) > 25) awake = clock + 1.2;
  }
  function move(b, dt, t, wind) {
    var before = b.y, k = Math.min(1, dt * (4.6 - b.z * 1.8)), push = sv * (.2 + b.z * .22);
    b.vy += (b.v + push - b.vy) * k; b.vx += (wind + Math.sin(t * b.f * .5 + b.p) * (14 + Math.min(90, Math.abs(sv) * .07)) - b.vx) * k;
    b.y = Math.max(-90, b.y + b.vy * dt); b.x += b.vx * dt; b.r += b.vr * (1 + Math.min(4, Math.abs(b.vy - b.v) / 90)) * dt;
    return land(b, before, t) || b.y > H || b.x < -20 || b.x > W + 20;
  }
  // quando o celular desce de repente (ou para de subir), o que está solto em cima do montinho salta
  function shake(dt, t) {
    var lift = slow - sv; if (lift < 160) return;
    var odds = Math.min(.5, lift / 900 * dt * 9), jump = Math.min(430, 70 + lift * .3);
    pile = pile.filter(function (q) {
      var P = phones[q.at], h = P.heap; if (loose.length > 140 || q.base + q.up < h[q.bin] - 4 || Math.random() > odds) return true;
      h[q.bin] = Math.max(0, h[q.bin] - q.up);
      loose.push({ x: P.x + q.dx, y: P.y + edge(P, q.dx) - h[q.bin] - 2, z: q.z, s: q.s / 1.05, v: 72 + q.z * 78, vx: rnd(-.45, .45) * jump, vy: -jump * rnd(.45, 1), r: q.r, vr: rnd(-6, 6), p: rnd(0, 6.28), f: rnd(1.6, 4), c: q.c, life: q.life - (t - q.t) });
      return false;
    });
  }

  function relayout() { layout(); drawSky(clock); drawStrip(clock); }
  var clock = 0, last = 0, id = 0, turn = 0, seen = { sky: true, strip: true };
  relayout();
  requestAnimationFrame(function () { sky.classList.add('on'); strip.classList.add('on'); });
  var width = innerWidth;
  addEventListener('resize', function () { if (innerWidth !== width) { width = innerWidth; relayout(); } });
  if (document.fonts && document.fonts.load) document.fonts.load('800 40px Manrope').then(relayout, function () {});
  if ('ResizeObserver' in window) { var hh = hero.offsetHeight; new ResizeObserver(function () { if (hero.offsetHeight !== hh) { hh = hero.offsetHeight; relayout(); } }).observe(hero); } // troca de idioma muda a altura
  if (still) return;

  // 30 quadros por segundo bastam, e fora da tela não roda nada
  function loop(ts) {
    id = requestAnimationFrame(loop);
    if (last && ts - last < (clock < awake ? 15 : 31)) return; // rolando, vai a 60 para acompanhar o dedo
    var dt = last ? Math.min(.06, (ts - last) / 1000) : 0;
    last = ts; clock += dt; step(dt, clock); drawSky(clock);
    if (seen.strip && (turn = !turn)) drawStrip(clock); // o cordão balança devagar: metade dos quadros
  }
  function check() { var on = seen.sky && !document.hidden; if (on && !id) { last = 0; at = scrollY * scale; sv = slow = 0; id = requestAnimationFrame(loop); } if (!on && id) { cancelAnimationFrame(id); id = 0; } }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { seen[e.target === sky ? 'sky' : 'strip'] = e.isIntersecting; }); check(); }, { rootMargin: '160px 0px' });
    io.observe(sky); io.observe(strip);
  }
  document.addEventListener('visibilitychange', check);
  check();
})();
