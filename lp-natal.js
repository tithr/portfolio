/* Natal na abertura: um cordão de luzes que acende sob a barra e neve que cai e se junta em cima dos celulares.
   Aparece sozinho de 1º de dezembro a 6 de janeiro. ?natal=1 força, ?natal=0 desliga. */
(function () {
  var main = document.querySelector('.lp main'), hero = document.querySelector('.lp-hero'), nav = document.querySelector('.nav');
  if (!main || !hero || !nav) return;
  var forced = new URLSearchParams(location.search).get('natal');
  var now = new Date(), m = now.getMonth(), d = now.getDate();
  if (forced === '0' || (forced !== '1' && !(m === 11 || (m === 0 && d <= 6)))) return;

  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = document.createElement('canvas');
  canvas.className = 'lp-natal';
  canvas.setAttribute('aria-hidden', 'true');
  main.insertBefore(canvas, main.firstChild);
  var ctx = canvas.getContext('2d');

  var W = 0, H = 0, wireY = 0, flakes = [], bulbs = [], ledges = [], swags = 2, sag = 30;
  var COLORS = ['#ff5a8a', '#6f8cff', '#48d06f', '#ffb347', '#ff5c57'];
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  // brilhos prontos, um por cor, para não refazer o degradê em cada quadro
  function glow(color, core) {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, color); r.addColorStop(core, color); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return c;
  }
  var halos = COLORS.map(function (c) {
    var n = parseInt(c.slice(1), 16), rgb = (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
    var k = document.createElement('canvas'); k.width = k.height = 64;
    var g = k.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(' + rgb + ',.75)'); r.addColorStop(.3, 'rgba(' + rgb + ',.28)'); r.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return k;
  });
  var soft = glow('rgba(255,255,255,1)', .35);

  // altura do fio em x: cada barriga é uma parábola presa nas pontas
  function wire(x) { var u = (x / (W / swags)) % 1; return wireY + sag * 4 * u * (1 - u); }

  function newFlake(any) {
    var z = Math.random();
    return { x: rnd(-20, W + 20), y: any ? rnd(wireY, H) : wireY - rnd(0, 40), z: z, r: .9 + z * z * 2.5, v: 20 + z * 42, a: .4 + z * .5, p: rnd(0, 6.28), w: rnd(.4, 1.1), near: z > .93 };
  }

  function layout() {
    var width = main.offsetWidth;
    var mr = main.getBoundingClientRect(), k = width / mr.width; // o body tem zoom: tudo volta para px de layout
    var top = nav.getBoundingClientRect().height * k - (mr.top + scrollY) * k; // base da barra, medida a partir do main
    var hr = hero.getBoundingClientRect(), bottom = (hr.bottom - mr.top) * k;
    var y0 = Math.min(0, top);
    W = width; H = Math.round(bottom - y0 + 60); wireY = top - y0;
    canvas.style.top = y0 + 'px'; canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    swags = W > 900 ? 4 : 2; sag = W > 900 ? 34 : 26;
    bulbs = [];
    var per = Math.round(W / swags / (W > 900 ? 40 : 32));
    for (var i = 0; i < per * swags; i++) {
      var x = (i + .5) * W / (per * swags);
      bulbs.push({ x: x, y: wire(x), c: i % COLORS.length, p: rnd(0, 6.28), s: rnd(.6, 1.3) });
    }

    // topo dos celulares, onde a neve se junta (o da frente cobre parte do de trás)
    var old = ledges;
    ledges = ['.lp-front', '.lp-back'].map(function (sel, n) {
      var r = hero.querySelector(sel).getBoundingClientRect();
      var L = { x: (r.left - mr.left) * k, y: (r.top - mr.top) * k - y0, w: r.width * k };
      L.rad = L.w * .15; L.n = 48;
      L.h = old[n] ? old[n].h : new Float32Array(L.n + 1);
      return L;
    });
    ledges[1].end = ledges[0].x;
    ledges[0].end = ledges[0].x + ledges[0].w;

    var count = Math.round(Math.min(150, W * H / 7600));
    while (flakes.length < count) flakes.push(newFlake(still));
    flakes.length = count;
    if (still) flakes = flakes.filter(function (f) { return !ledges.some(function (L) { return f.x > L.x - 4 && f.x < L.x + L.w + 4 && f.y > L.y - 14; }); });
  }

  // a borda do celular é curva nos cantos
  function edge(L, x) {
    var u = Math.min(x - L.x, L.x + L.w - x);
    if (u >= L.rad) return L.y;
    var q = L.rad - Math.max(0, u);
    return L.y + L.rad - Math.sqrt(Math.max(0, L.rad * L.rad - q * q));
  }
  function limit(L, i) { // mais neve no meio, nada na quina
    var u = i / L.n, e = Math.min(u, 1 - u);
    return Math.min(1, Math.max(0, (e - .045) / .16)) * L.w * (.042 + .012 * Math.sin(i * .55 + L.w) + .008 * Math.sin(i * 1.3));
  }
  function pile(L, x, amount) {
    var c = (x - L.x) / L.w * L.n;
    for (var i = Math.max(0, Math.floor(c - 4)); i <= Math.min(L.n, c + 4); i++) {
      var g = Math.exp(-(i - c) * (i - c) / 5);
      L.h[i] = Math.min(limit(L, i), L.h[i] + amount * g);
    }
  }
  function depth(L, x) {
    var c = (x - L.x) / L.w * L.n, i = Math.max(0, Math.min(L.n - 1, Math.floor(c)));
    return L.h[i] + (L.h[i + 1] - L.h[i]) * (c - i);
  }

  function drawPile(L, shade) {
    ctx.save();
    ctx.beginPath(); ctx.rect(L.x - 2, 0, L.end - L.x + 2, H); ctx.clip();
    ctx.beginPath();
    var i, x, first = true;
    for (i = 0; i <= L.n; i++) { x = L.x + i / L.n * L.w; var y = edge(L, x) - L.h[i]; first ? ctx.moveTo(x, y) : ctx.lineTo(x, y); first = false; }
    for (i = L.n; i >= 0; i--) { x = L.x + i / L.n * L.w; ctx.lineTo(x, edge(L, x) + Math.min(L.h[i] * .22, 2.4)); }
    ctx.closePath();
    var g = ctx.createLinearGradient(0, L.y - L.w * .06, 0, L.y + 6);
    g.addColorStop(0, shade ? '#c3cce6' : '#ffffff'); g.addColorStop(1, shade ? '#8c9ac6' : '#b9c6ee');
    ctx.fillStyle = g; ctx.fill();
    ctx.restore();
  }

  function drawLights(t) {
    ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(8,12,34,.75)';
    ctx.beginPath();
    for (var x = 0; x <= W; x += 6) x ? ctx.lineTo(x, wire(x)) : ctx.moveTo(0, wire(0));
    ctx.lineTo(W, wire(W - .01)); ctx.stroke();
    for (var i = 0; i < bulbs.length; i++) {
      var b = bulbs[i];
      // acendem em sequência, do centro para as pontas, e depois respiram cada uma no seu tempo
      var on = still ? 1 : Math.max(0, Math.min(1, (t - .5 - Math.abs(b.x / W - .5) * 2.6) / .3));
      var lit = still ? 1 : on * (.72 + .28 * Math.sin(t * b.s * 1.6 + b.p));
      var sway = still ? 0 : Math.sin(t * .9 + b.x * .012) * .09;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(sway);
      if (lit > 0) { ctx.globalAlpha = lit; ctx.drawImage(halos[b.c], -25, -16, 50, 50); ctx.globalAlpha = 1; }
      ctx.fillStyle = '#0b1030'; ctx.fillRect(-2, -1, 4, 4.5);
      ctx.beginPath(); ctx.moveTo(-2.4, 3.2); ctx.bezierCurveTo(-5.4, 7.5, -3.6, 13, 0, 14.5); ctx.bezierCurveTo(3.6, 13, 5.4, 7.5, 2.4, 3.2); ctx.closePath();
      ctx.fillStyle = '#232c5c'; ctx.fill();
      ctx.globalAlpha = lit; ctx.fillStyle = COLORS[b.c]; ctx.fill();
      ctx.globalAlpha = lit * .8; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-.9, 7.2, 1, 2.1, .2, 0, 6.3); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function step(dt, t) {
    var wind = Math.sin(t * .17) * 9 + Math.sin(t * .43) * 4;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i], before = f.y;
      f.y += f.v * dt;
      f.x += (wind * (.4 + f.z) + Math.sin(t * f.w + f.p) * 8) * dt;
      if (!f.near) for (var n = 0; n < 2; n++) {
        var L = ledges[n];
        if (f.x <= L.x || f.x >= L.end) continue;
        var s = edge(L, f.x) - depth(L, f.x);
        if (before <= s && f.y > s) { pile(L, f.x, .5 + f.r * .35); flakes[i] = newFlake(false); break; }
        // quem passou da borda por cima do canto some atrás do celular
        if (f.y > s + 4) { flakes[i] = newFlake(false); break; }
      }
      if (f.y > H + 6 || f.x < -40 || f.x > W + 40) flakes[i] = newFlake(false);
    }
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    drawPile(ledges[1], true); drawPile(ledges[0], false);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i], s = f.r * 2.6;
      ctx.globalAlpha = f.a * Math.max(0, Math.min(1, (f.y - wireY + 10) / 50)) * Math.min(1, (H - f.y) / 160);
      if (ctx.globalAlpha > 0 && f.y < H) ctx.drawImage(soft, f.x - s / 2, f.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    drawLights(t);
  }

  function settle(q) { ledges.forEach(function (L) { for (var i = 0; i <= L.n; i++) L.h[i] = Math.max(L.h[i], limit(L, i) * q); }); }

  layout();
  requestAnimationFrame(function () { canvas.classList.add('on'); });
  if (still) {
    settle(1); draw(0);
  } else settle(.3);

  var width = innerWidth;
  function relayout() { layout(); if (still) { settle(1); draw(0); } }
  addEventListener('resize', function () { if (innerWidth !== width) { width = innerWidth; relayout(); } });
  addEventListener('load', relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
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
