/* story dinâmico: desenha na hora uma imagem 1080 × 1920 com o que está na página agora (textos no idioma escolhido, prints,
   lista e enfeite de Natal, se for época). Por isso nunca fica desatualizado. Uso: nevyStory('id-da-seção') → Blob JPEG. */
(function () {
  var W = 1080, H = 1920, M = 84, FONT = 'Manrope, -apple-system, sans-serif';
  var clean = function (el) { return el ? el.innerText.replace(/\s*\n\s*/g, ' ').trim() : ''; };
  var shown = function (el) { return el && el.getClientRects().length > 0; };

  function lines(ctx, text, max) {
    var out = [], cur = '';
    text.split(/\s+/).forEach(function (w) {
      var t = cur ? cur + ' ' + w : w;
      if (cur && ctx.measureText(t).width > max) { out.push(cur); cur = w; } else cur = t;
    });
    if (cur) out.push(cur);
    return out;
  }
  // escreve um parágrafo, diminuindo a letra se passar do número de linhas; devolve a altura usada
  function write(ctx, text, x, y, o) {
    var size = o.size, l;
    for (;;) {
      ctx.font = o.weight + ' ' + size + 'px ' + FONT;
      if ('letterSpacing' in ctx) ctx.letterSpacing = (o.track || 0) * size + 'px';
      l = lines(ctx, text, o.max);
      var wide = l.some(function (s) { return ctx.measureText(s).width > o.max; });
      if ((l.length <= o.rows && !wide) || size <= o.min) break;
      size -= 2;
    }
    if (l.length > o.rows) { l = l.slice(0, o.rows); l[o.rows - 1] = l[o.rows - 1].replace(/[\s,.;:]*$/, '') + '…'; }
    ctx.fillStyle = o.color; ctx.textBaseline = 'alphabetic';
    var lh = size * o.lead;
    l.forEach(function (s, i) {
      var by = y + size * .82 + i * lh;
      if (o.dot && i === l.length - 1 && /\.$/.test(s)) {
        s = s.slice(0, -1); ctx.fillText(s, x, by);
        var w = ctx.measureText(s).width; ctx.fillStyle = o.dot; ctx.fillText('.', x + w, by); ctx.fillStyle = o.color;
      } else ctx.fillText(s, x, by);
    });
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    return size * .82 + (l.length - 1) * lh + size * .3;
  }
  var snowy = false;
  function box(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  function device(ctx, img, x, y, w, tablet, dim) {
    var h = w * img.naturalHeight / img.naturalWidth, p = w * (tablet ? .028 : .03), r = w * (tablet ? .05 : .15);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 70; ctx.shadowOffsetY = 34;
    var g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#3a404c'); g.addColorStop(.38, '#12151c'); g.addColorStop(1, '#1d222c');
    ctx.fillStyle = g; box(ctx, x - p, y - p, w + 2 * p, h + 2 * p, r + p); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 2; box(ctx, x - p, y - p, w + 2 * p, h + 2 * p, r + p); ctx.stroke();
    ctx.save(); box(ctx, x, y, w, h, r); ctx.clip(); ctx.drawImage(img, x, y, w, h);
    if (dim) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(x, y, w, h); }
    ctx.restore();
    if (!tablet && !(img.currentSrc || img.src).includes('android')) { ctx.fillStyle = '#000'; box(ctx, x + w * .345, y + w * .032, w * .31, w * .088, w * .05); ctx.fill(); }
    var d = { x: x - p, y: y - p, w: w + 2 * p, r: r + p };
    if (snowy) cap(ctx, d, x % 7); // cada aparelho com a sua neve, antes de desenhar o próximo por cima
    return d;
  }

  /* ---- Natal ---- */
  var BULBS = ['#ff5a8a', '#6f8cff', '#48d06f', '#ffb347', '#ff5c57'];
  function random(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function snow(ctx, rnd, from, to, n) {
    for (var i = 0; i < n; i++) {
      var z = rnd(), x = rnd() * W, y = from + rnd() * (to - from), r = 2.4 + z * z * 7;
      var g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,' + (.45 + z * .5) + ')'); g.addColorStop(.4, 'rgba(255,255,255,' + (.4 + z * .4) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  function cap(ctx, d, seed) { // neve em cima do aparelho
    if (d.y > H) return;
    var n = 60, top = [], base = [];
    for (var i = 0; i <= n; i++) {
      var u = i / n, x = d.x + u * d.w, e = Math.min(u, 1 - u) * d.w, q = Math.max(0, d.r - e);
      var y = d.y + d.r - Math.sqrt(Math.max(0, d.r * d.r - q * q));
      var h = Math.min(1, Math.max(0, (Math.min(u, 1 - u) - .045) / .16)) * d.w * (.045 + .012 * Math.sin(i * .45 + seed) + .008 * Math.sin(i * 1.1));
      top.push([x, y - h]); base.unshift([x, y + Math.min(h * .2, 5)]);
    }
    ctx.beginPath(); top.concat(base).forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath();
    var g = ctx.createLinearGradient(0, d.y - d.w * .06, 0, d.y + 14); g.addColorStop(0, '#fff'); g.addColorStop(1, '#b9c6ee'); ctx.fillStyle = g; ctx.fill();
  }
  function lights(ctx) {
    var sag = 74, wire = function (x) { var u = (x / (W / 2)) % 1; return sag * 4 * u * (1 - u); };
    ctx.strokeStyle = 'rgba(8,12,34,.8)'; ctx.lineWidth = 4; ctx.beginPath();
    for (var x = 0; x <= W; x += 6) x ? ctx.lineTo(x, wire(Math.min(x, W - .01))) : ctx.moveTo(0, 0);
    ctx.stroke();
    for (var i = 0; i < 14; i++) {
      var bx = (i + .5) * W / 14, by = wire(bx), c = BULBS[i % 5], g = ctx.createRadialGradient(bx, by + 24, 0, bx, by + 24, 72);
      g.addColorStop(0, c + 'b0'); g.addColorStop(.35, c + '40'); g.addColorStop(1, c + '00'); ctx.fillStyle = g; ctx.fillRect(bx - 72, by - 48, 144, 144);
      ctx.fillStyle = '#0b1030'; ctx.fillRect(bx - 6, by - 3, 12, 13);
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(bx - 7, by + 9); ctx.bezierCurveTo(bx - 16, by + 22, bx - 11, by + 38, bx, by + 43); ctx.bezierCurveTo(bx + 11, by + 38, bx + 16, by + 22, bx + 7, by + 9); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(bx - 3, by + 21, 3, 6, .2, 0, 6.3); ctx.fill();
    }
  }

  // o que a seção tem para mostrar, lido da página
  function read(id) {
    var el = id ? document.getElementById(id) : document.querySelector('main section');
    var pick = function (s) { return [].slice.call(el.querySelectorAll(s)).filter(shown); };
    var title = pick('h1, h2, .lp-big')[0] || pick('a[href^="mailto"]')[0];
    var text = pick('p').filter(function (p) { return !p.matches('.eyebrow, .lp-plat, .lp-big, .lp-legal, .contact-note, .share-note, .lp-form-msg') && !p.closest('.guide-step, .share-picker, form, li, figure') && clean(p).length > 24; })[0];
    var items = pick('.lp-feats li, .case-timeline li, .projects .project-info span:first-child').map(function (li) {
      var b = li.querySelector('b'), s = li.querySelector('span'), i = li.querySelector('i');
      return b ? { t: clean(b), d: clean(s), s: clean(i) } : { t: clean(li), d: '', s: '' };
    });
    var imgs = pick('.phone-screen img, .ipad-screen img');
    return { el: el, eyebrow: clean(pick('.eyebrow')[0]), title: clean(title), text: clean(text), items: items, imgs: imgs, tablet: !!pick('.ipad-screen')[0], hero: !id || el === document.querySelector('main section') };
  }

  window.nevyStory = async function (id) {
    var s = read(id), xmas = !!document.querySelector('.lp-natal'), nevy = document.body.classList.contains('lp');
    await document.fonts.load('700 80px Manrope'); await document.fonts.ready;
    await Promise.all(s.imgs.map(function (i) { i.loading = 'eager'; return i.decode().catch(function () {}); }));
    s.imgs = s.imgs.filter(function (i) { return i.naturalWidth; });
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d'), rnd = random(77), g;

    snowy = xmas;
    ctx.fillStyle = '#07090e'; ctx.fillRect(0, 0, W, H);
    var mesh = document.querySelector('.lp-mesh canvas');
    if (nevy && mesh) { // o mesmo gradiente da abertura, no quadro em que está agora
      ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = s.hero ? .9 : .5; ctx.drawImage(mesh, 0, 0, W, s.hero ? 1500 : 1000); ctx.globalAlpha = 1;
      g = ctx.createLinearGradient(0, s.hero ? 500 : 100, 0, s.hero ? 1500 : 1000);
    } else {
      g = ctx.createRadialGradient(W * .8, 200, 0, W * .8, 200, 1100); g.addColorStop(0, 'rgba(41,151,255,.42)'); g.addColorStop(1, 'rgba(7,9,14,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      g = ctx.createLinearGradient(0, 900, 0, 1300);
    }
    g.addColorStop(0, 'rgba(7,9,14,0)'); g.addColorStop(1, '#07090e'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // topo, rodapé e a faixa da direita ficam livres: o Instagram põe botões por cima
    if (xmas) snow(ctx, rnd, 90, 1560, 110); // a neve fica atrás do texto e dos aparelhos
    var y = 230, wide = W - M - 200, mark = clean(document.querySelector('.mark'));
    y += write(ctx, mark, M, y, { size: 52, min: 52, rows: 1, max: 600, weight: 700, track: -.05, lead: 1, color: '#fff', dot: '#2997ff' }) + 56;
    if (s.eyebrow && !s.hero) y += write(ctx, s.eyebrow, M, y, { size: 32, min: 26, rows: 1, max: W - 2 * M, weight: 600, lead: 1, color: '#9dbcff' }) + 22;
    y += write(ctx, s.title, M, y, { size: s.imgs.length || s.items.length ? 104 : 150, min: 64, rows: 3, max: wide, weight: 700, track: -.065, lead: .98, color: '#f5f5f7', dot: '#2997ff' }) + 34;
    if (s.text) y += write(ctx, s.text, M, y, { size: s.imgs.length || s.items.length ? 38 : 50, min: 34, rows: s.imgs.length || s.items.length ? 5 : 10, max: wide, weight: 500, track: -.02, lead: 1.42, color: '#e0e3ee' }) + 10;

    var top = y + 96;
    if (s.tablet) {
      var tw = Math.min(840, (H - top + 260) / 1.45); device(ctx, s.imgs[0], (W - tw) / 2, top, tw, true);
    } else if (s.imgs.length >= 2) {
      var front = s.hero ? s.imgs[1] : s.imgs[0], back = s.hero ? s.imgs[0] : s.imgs[1], fw = 520;
      device(ctx, back, s.hero ? M + 6 : W - M - 440, top + 150, 440, false, true);
      device(ctx, front, s.hero ? W - M - fw - 6 : M + 6, top, fw, false);
    } else if (s.imgs.length === 1) device(ctx, s.imgs[0], (W - 600) / 2, top, 600, false);
    else if (s.items.length) {
      top = y + 40;
      var room = H - 330 - top, count = Math.min(s.items.length, Math.max(2, Math.floor(room / 158))), step = Math.min(210, room / count);
      s.items.slice(0, count).forEach(function (it, i) {
        var iy = top + i * step;
        ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(M, iy, W - 2 * M, 2);
        var sw = 0;
        if (it.s) { ctx.font = '600 28px ' + FONT; sw = ctx.measureText(it.s).width; ctx.fillStyle = '#9dbcff'; ctx.fillText(it.s, W - M - sw, iy + 58); sw += 30; }
        var h = write(ctx, it.t, M, iy + 28, { size: 40, min: 32, rows: 1, max: W - 2 * M - sw, weight: 700, track: -.04, lead: 1, color: '#f5f5f7' });
        if (it.d) write(ctx, it.d, M, iy + 38 + h, { size: 28, min: 25, rows: 2, max: W - 2 * M, weight: 500, track: -.01, lead: 1.35, color: '#c3c6d2' });
      });
    }

    if (xmas) lights(ctx);

    // endereço, por cima de um fundo que apaga os prints
    g = ctx.createLinearGradient(0, H - 420, 0, H - 230); g.addColorStop(0, 'rgba(7,9,14,0)'); g.addColorStop(1, '#07090e'); ctx.fillStyle = g; ctx.fillRect(0, H - 420, W, 420);
    var canon = (document.querySelector('link[rel="canonical"]') || {}).href || location.href;
    write(ctx, canon.replace(/^https?:\/\//, '').replace(/\/$/, ''), M, H - 200, { size: 42, min: 30, rows: 1, max: W - 2 * M, weight: 700, track: -.03, lead: 1, color: '#fff' });

    return new Promise(function (ok, no) { c.toBlob(function (b) { b ? ok(b) : no(new Error('story')); }, 'image/jpeg', .92); });
  };
})();
