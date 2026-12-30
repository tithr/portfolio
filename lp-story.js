/* story dinâmico: desenha na hora uma imagem 1080 × 1920 com o que está na página agora (textos no idioma escolhido, prints,
   lista e enfeite de ano novo, se for época). Por isso nunca fica desatualizado. Uso: nevyStory('id-da-seção') → Blob JPEG. */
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
  var party = null;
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
    if (!tablet && !(img.currentSrc || img.src).includes('android')) { ctx.fillStyle = '#000'; box(ctx, x + w * .38, y + w * .042, w * .24, w * .067, w * .034); ctx.fill(); }
    var d = { x: x - p, y: y - p, w: w + 2 * p, r: r + p };
    if (party) party.drawRest(ctx, d, 11 + x % 50); // cada aparelho com o seu confete, antes de desenhar o próximo por cima
    return d;
  }

  /* ---- ano novo: os desenhos vêm de lp-ano-novo.js ---- */
  function sky(ctx, F, hero) { // fogos e confete, atrás do texto e dos aparelhos
    F.drawBurst(ctx, 880, 400, 250, F.fire[0], 5, .4, hero ? .95 : .8);
    F.drawBurst(ctx, 1010, 800, 170, F.fire[3], 9, .45, .7);
    F.drawBurst(ctx, 130, 1010, 190, F.fire[1], 14, .42, .75);
    var rnd = F.random(77);
    for (var i = 0; i < 74; i++) {
      var x = rnd() * W, y = 150 + rnd() * 1420, z = rnd(), rot = rnd() * 6.3, flip = .35 + rnd() * .65, c = F.paper[Math.floor(rnd() * F.paper.length)];
      ctx.globalAlpha = .35 + z * .5; F.drawPaper(ctx, x, y, 12 + z * 13, rot, flip, c);
    }
    ctx.globalAlpha = 1;
  }
  function lights(ctx, F) {
    var sag = 66, wire = function (x) { var u = (x / (W / 2)) % 1; return sag * 4 * u * (1 - u); }, size = 84, x0 = M + 27;
    ctx.strokeStyle = 'rgba(8,12,34,.8)'; ctx.lineWidth = 4; ctx.beginPath();
    for (var x = 0; x <= W; x += 6) x ? ctx.lineTo(x, wire(Math.min(x, W - .01))) : ctx.moveTo(0, 0);
    ctx.stroke();
    for (var i = 0; i < 16; i++) { var bx = (i + .5) * W / 16; if (bx < x0 - 40 || bx > x0 + 3 * 72 + 50) F.drawGlobe(ctx, bx, wire(bx), 2.9, F.warm[i % 3], 1); }
    F.year.split('').forEach(function (c, i) { F.drawDigit(ctx, c, x0 + i * 72, wire(x0 + i * 72), size, [.05, -.04, .03, -.05][i], .45); });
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
    var imgs = pick('.phone-screen img, .ipad-screen img, .lp-watch img');
    return { el: el, eyebrow: clean(pick('.eyebrow')[0]), title: clean(title), text: clean(text), items: items, imgs: imgs, tablet: !!pick('.ipad-screen')[0], watch: !!pick('.lp-watch')[0], hero: !id || el === document.querySelector('main section') };
  }

  window.nevyStory = async function (id) {
    var s = read(id), F = window.nevyFesta && window.nevyFesta.on ? window.nevyFesta : null, nevy = document.body.classList.contains('lp');
    await document.fonts.load('700 80px Manrope'); await document.fonts.ready;
    await Promise.all(s.imgs.map(function (i) { i.loading = 'eager'; return i.decode().catch(function () {}); }));
    s.imgs = s.imgs.filter(function (i) { return i.naturalWidth; });
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d'), g;

    party = F;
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
    if (F) sky(ctx, F, s.hero);
    var y = 230, wide = W - M - 200, mark = clean(document.querySelector('.mark'));
    y += write(ctx, mark, M, y, { size: 52, min: 52, rows: 1, max: 600, weight: 700, track: -.05, lead: 1, color: '#fff', dot: '#2997ff' }) + 56;
    if (s.eyebrow && !s.hero) y += write(ctx, s.eyebrow, M, y, { size: 32, min: 26, rows: 1, max: W - 2 * M, weight: 600, lead: 1, color: '#9dbcff' }) + 22;
    y += write(ctx, s.title, M, y, { size: s.imgs.length || s.items.length ? 104 : 150, min: 64, rows: 3, max: wide, weight: 700, track: -.065, lead: .98, color: '#f5f5f7', dot: '#2997ff' }) + 34;
    if (s.text) y += write(ctx, s.text, M, y, { size: s.imgs.length || s.items.length ? 38 : 50, min: 34, rows: s.imgs.length || s.items.length ? 5 : 10, max: wide, weight: 500, track: -.02, lead: 1.42, color: '#e0e3ee' }) + 10;

    var top = y + 96;
    if (s.watch) { // o relógio já vem inteiro na imagem
      var wh = Math.min(1180, H - top - 40), ww = wh * s.imgs[0].naturalWidth / s.imgs[0].naturalHeight; ctx.drawImage(s.imgs[0], (W - ww) / 2, top - 60, ww, wh);
    } else if (s.tablet) {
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

    if (F) { ctx.save(); lights(ctx, F); ctx.restore(); ctx.textAlign = 'left'; }

    // endereço, por cima de um fundo que apaga os prints
    g = ctx.createLinearGradient(0, H - 420, 0, H - 230); g.addColorStop(0, 'rgba(7,9,14,0)'); g.addColorStop(1, '#07090e'); ctx.fillStyle = g; ctx.fillRect(0, H - 420, W, 420);
    var canon = (document.querySelector('link[rel="canonical"]') || {}).href || location.href;
    write(ctx, canon.replace(/^https?:\/\//, '').replace(/\/$/, ''), M, H - 200, { size: 42, min: 30, rows: 1, max: W - 2 * M, weight: 700, track: -.03, lead: 1, color: '#fff' });

    return new Promise(function (ok, no) { c.toBlob(function (b) { b ? ok(b) : no(new Error('story')); }, 'image/jpeg', .92); });
  };
})();
