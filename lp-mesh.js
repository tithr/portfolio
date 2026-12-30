/* fundo em gradiente dinâmico do nevy, com as cores da abertura do app: grade 4×4 de cores com os pontos
   passeando sem parar, grão fino por cima e um fade na entrada. Para com movimento reduzido. */
(function () {
  var host = document.querySelector('.lp-mesh');
  if (!host) return;
  var canvas = host.querySelector('canvas');
  var ctx = canvas.getContext('2d');
  var hex = function (n) { return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  // mesmas 16 cores do app (linha por linha)
  var colors = [
    0x1F2C86, 0x263384, 0x3448A8, 0x22307E,
    0x2C3E9E, 0x5A78CC, 0x8AA4DE, 0x2F45A4,
    0x26388E, 0x8C7A9A, 0x6A86D2, 0x22307E,
    0x1F2C86, 0x3A52B4, 0x7590D6, 0x263384
  ].map(hex);
  var W = 112, H = 72, SIGMA = 0.135;
  var SPEED = 1.9, REACH = 1.75; // mais rápido e mais longe que no app, para o movimento aparecer atrás do texto
  canvas.width = W; canvas.height = H;
  var img = ctx.createImageData(W, H);
  var pts = new Array(16);

  function place(t) {
    for (var row = 0; row < 4; row++) for (var col = 0; col < 4; col++) {
      var seed = row * 4 + col;
      var sx = 0.35 + 0.05 * ((row + col) % 4), sy = 0.3 + 0.05 * ((row * 3 + col) % 5);
      var ix = col > 0 && col < 3, iy = row > 0 && row < 3;
      var warm = row === 2 && col === 1;
      var rx = ix ? (iy ? (warm ? 0.22 : 0.12) : 0.06) * REACH : 0;
      var ry = iy ? (ix ? (warm ? 0.18 : 0.1) : 0.06) * REACH : 0;
      pts[seed] = [
        col / 3 + (Math.sin(t * sx + seed * 1.7) - Math.sin(seed * 1.7)) * rx,
        row / 3 + (Math.cos(t * sy + seed * 2.3) - Math.cos(seed * 2.3)) * ry
      ];
    }
  }

  // o peso de cada cor é exp(-(dx² + dy²)k) = exp(-dx²k) · exp(-dy²k): basta calcular por coluna e por linha
  var EX = new Float32Array(16 * W), EY = new Float32Array(16 * H), K = 1 / (2 * SIGMA * SIGMA);
  function draw(t) {
    place(t);
    var d = img.data, i = 0, p, x, y;
    for (p = 0; p < 16; p++) {
      for (x = 0; x < W; x++) { var dx = x / (W - 1) - pts[p][0]; EX[x * 16 + p] = Math.exp(-dx * dx * K); }
      for (y = 0; y < H; y++) { var dy = y / (H - 1) - pts[p][1]; EY[y * 16 + p] = Math.exp(-dy * dy * K); }
    }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var r = 0, g = 0, b = 0, s = 0;
      for (p = 0; p < 16; p++) { var w = EX[x * 16 + p] * EY[y * 16 + p], c = colors[p]; s += w; r += c[0] * w; g += c[1] * w; b += c[2] * w; }
      d[i++] = r / s; d[i++] = g / s; d[i++] = b / s; d[i++] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  // grão gerado uma vez e repetido
  var gc = document.createElement('canvas'); gc.width = gc.height = 160;
  var gx = gc.getContext('2d'), gd = gx.createImageData(160, 160);
  for (var q = 0; q < gd.data.length; q += 4) { var n = Math.random() * 255; gd.data[q] = gd.data[q + 1] = gd.data[q + 2] = n; gd.data[q + 3] = 255; }
  gx.putImageData(gd, 0, 0);
  host.style.setProperty('--grain', 'url(' + gc.toDataURL('image/png') + ')');

  draw(0);
  requestAnimationFrame(function () { host.classList.add('on'); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var start = performance.now(), last = 0, visible = true, id = 0;
  function loop(now) {
    if (now - last > 38) { last = now; draw(((now - start) / 1000 * SPEED) % 7200); }
    id = requestAnimationFrame(loop);
  }
  function check() { var on = visible && !document.hidden; if (on && !id) id = requestAnimationFrame(loop); if (!on && id) { cancelAnimationFrame(id); id = 0; } }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; check(); }).observe(host);
  document.addEventListener('visibilitychange', check);
  check();
})();
