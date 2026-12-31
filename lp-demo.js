/* demonstração do nevy dentro do iPhone da landing: escrever refeições, foto de exemplo e água.
   É uma recriação das telas, não o app. Só é baixada quando a pessoa toca em experimentar, e nada do que
   for escrito sai do navegador. Os alimentos vêm de lp-demo-alimentos.js, com os valores do app. */
(function () {
  var base = document.currentScript.src.replace(/lp-demo\.js.*$/, '');
  var PLATE = base + 'img/nevy/demo-prato.webp';
  var T = {
    pt: { today: 'hoje', ask: 'o que você comeu?', shoot: 'tirar foto ou escanear', add: 'adicionar', mic: 'ditar', diet: 'dieta', train: 'treino', send: 'registrar refeição', carb: 'carb.', prot: 'prot.', fat: 'gord.', macros: 'macros do dia', kcal: 'calorias', carbs: 'carboidratos', prots: 'proteínas', fats: 'gorduras', water: 'água', thinking: 'calculando',
      unknown: 'ainda não conheço esse por aqui. A demonstração só entende alimentos comuns; tente “duas maçãs”. No app a lista é bem maior.', noml: 'quanto de água? tente “um copo de água” ou “500ml de água”.', micNote: 'no app, você também pode falar o que comeu.', trainNote: 'treino e corrida ficam no app. Aqui dá para testar a dieta.', setNote: 'o perfil e as configurações ficam no app.', full: 'o dia da demonstração está cheio. Toque em uma refeição para apagar.',
      quick: 'refeições rápidas', quickP: 'o que você come sempre, a um toque de distância.', glass: 'copo de água', del: 'apagar', close: 'fechar', how: 'como o número foi calculado', howP: 'valor de cada alimento por 100g × a quantidade.',
      code: 'código de barras', label: 'tabela nutricional', only: 'só no app', codeNote: 'ler código de barras e tabela nutricional só funciona no app.', aim: 'aponte para o prato', aimP: 'na demonstração, a foto já vem pronta.', take: 'tirar foto', back: 'voltar', seeing: 'identificando o prato', found: 'prato identificado', macro: 'macros', edit: 'ajuste o que quiser antes de registrar.', log: 'registrar', less: 'menos', more: 'mais', why: 'é um exemplo pronto, para mostrar o caminho. No app, você confere e corrige cada item do mesmo jeito.',
      plate: 'prato com arroz, carne moída, brócolis, cenoura e salada de repolho', screen: 'demonstração do nevy', dayTotal: 'total do dia', list: ['arroz, feijão e frango', 'pão de queijo', 'banana'] },
    en: { today: 'today', ask: 'what did you eat?', shoot: 'take a photo or scan', add: 'add', mic: 'dictate', diet: 'diet', train: 'training', send: 'log meal', carb: 'carb', prot: 'prot', fat: 'fat', macros: 'macros today', kcal: 'calories', carbs: 'carbs', prots: 'protein', fats: 'fat', water: 'water', thinking: 'working it out',
      unknown: 'I do not know that one here yet. The demo only understands common foods; try “two apples”. The app knows far more.', noml: 'how much water? try “a glass of water” or “500ml of water”.', micNote: 'in the app you can also say what you ate.', trainNote: 'workouts and runs are in the app. Here you can try the diet side.', setNote: 'profile and settings are in the app.', full: 'the demo day is full. Tap a meal to delete it.',
      quick: 'quick meals', quickP: 'what you always eat, one tap away.', glass: 'glass of water', del: 'delete', close: 'close', how: 'how the number was worked out', howP: 'each food’s value per 100g × the amount.',
      code: 'barcode', label: 'nutrition label', only: 'app only', codeNote: 'scanning barcodes and nutrition labels only works in the app.', aim: 'point at the plate', aimP: 'in this demo the photo is ready for you.', take: 'take photo', back: 'back', seeing: 'identifying the plate', found: 'plate identified', macro: 'macros', edit: 'adjust anything before logging.', log: 'log', less: 'less', more: 'more', why: 'this is a ready-made example to show the flow. In the app you check and fix each item the same way.',
      plate: 'plate with rice, ground beef, broccoli, carrot and cabbage salad', screen: 'nevy demo', dayTotal: 'total for the day', list: ['rice, beans and chicken', 'cheese bread', 'banana'] }
  };
  var L = 'pt', t = function (k) { return T[L][k]; };
  var GOAL = { kcal: 2000, c: 245, p: 120, g: 60, water: 2000 };
  var I = {
    gear: '<path d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z"/><path d="m19.4 13.6 1.7 1.3-1.8 3.1-2-.8a7.6 7.6 0 0 1-2 1.2l-.3 2.1h-3.9l-.4-2.1a7.6 7.6 0 0 1-2-1.2l-2 .8L4.9 14.9l1.7-1.300a7.600 7.600 0 0 1 0-2.900L4.900 9.400l1.800-3.100 2 .8a7.600 7.600 0 0 1 2-1.200l.3-2.100h4l.3 2.100a7.600 7.600 0 0 1 2 1.200l2-.8 1.800 3.100-1.700 1.300a7.600 7.600 0 0 1 0 2.900Z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.6-4 3.500-6 7.500-6s6.900 2 7.500 6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    cam: '<path d="M4 8h3l1.600-2.400h6.800L17 8h3a1.500 1.500 0 0 1 1.500 1.500v8A1.500 1.500 0 0 1 20 19H4a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 4 8Z"/><circle cx="12" cy="13" r="3.400"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', up: '<path d="M12 19V6M6.500 11 12 5.500 17.500 11"/>', back: '<path d="M9 6 4.500 10.500 9 15M5 10.500h9a5 5 0 0 1 0 10h-2"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', drop: '<path d="M12 3.500s6 6.600 6 10.700a6 6 0 0 1-12 0C6 10.100 12 3.500 12 3.500Z" fill="#7cc8f2" stroke="none"/>'
  };
  I.code = '<path d="M4 8V5.500A1.500 1.500 0 0 1 5.500 4H8M16 4h2.500A1.500 1.500 0 0 1 20 5.500V8M20 16v2.500a1.500 1.500 0 0 1-1.500 1.500H16M8 20H5.500A1.500 1.500 0 0 1 4 18.500V16M8 8.500v7M11 8.500v7M13.500 8.500v7M16 8.500v7"/>';
  I.label = '<rect x="5" y="3.500" width="14" height="17" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>';
  var icon = function (n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + I[n] + '</svg>'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var num = function (n) { return Math.round(n).toLocaleString(L === 'en' ? 'en-US' : 'pt-BR'); };
  var liters = function (ml) { var v = Math.round(ml / 10) / 100; return ml < 1000 && ml % 100 ? Math.round(ml) + 'ml' : v.toLocaleString(L === 'en' ? 'en-US' : 'pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + 'L'; };

  /* ---- leitura do texto, com as mesmas regras básicas do app ---- */
  var COUNT = { pt: { meio: .5, meia: .5, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10 }, en: { half: .5, a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 } };
  var UNIT = { g: 1, gr: 1, grama: 1, gramas: 1, gram: 1, grams: 1, kg: 1000, quilo: 1000, kilo: 1000, ml: 1, l: 1000, litro: 1000, litros: 1000, liter: 1000, liters: 1000, oz: 28.35 };
  var foods = [], byWord = { pt: {}, en: {} };
  function index() {
    foods = window.nevyAlimentos.map(function (f) { return { pt: f[0], en: f[1], kcal: f[2], p: f[3], c: f[4], g: f[5], portion: f[6], unit: f[7], words: { pt: f[8], en: f[9] } }; });
    foods.forEach(function (f) { ['pt', 'en'].forEach(function (l) { f.words[l].split('|').forEach(function (k) { var w = k.split(' '); (byWord[l][w[0]] = byWord[l][w[0]] || []).push({ w: w, f: f, n: k.length }); }); }); });
  }
  var words = function (s) { return norm(s).replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)(?=[a-z])/g, '$1 ').replace(/[^a-z0-9.\s-]/g, ' ').split(/\s+/).map(function (w) { return w.replace(/^\.+|\.+$/g, ''); }).filter(Boolean); };
  var value = function (w, l) { return /^\d*\.?\d+$/.test(w) ? parseFloat(w) : COUNT[l][w]; };
  function amount(list, l) { // o último número antes do alimento: { v, mass }
    for (var i = list.length - 1; i >= 0; i--) {
      var v = value(list[i], l); if (v === undefined) continue;
      var u = UNIT[list[i + 1]]; return { v: v * (u || 1), mass: !!u };
    }
    return null;
  }
  function read(text, l) {
    var ws = words(text), hits = [], items = [], prev = 0, len = 0;
    ws.forEach(function (w, i) { (byWord[l][w] || []).forEach(function (e) { if (e.w.every(function (x, j) { return ws[i + j] === x; })) hits.push({ a: i, b: i + e.w.length, n: e.n, f: e.f }); }); });
    hits.sort(function (x, y) { return y.n - x.n || x.a - y.a; });
    var kept = hits.filter(function (h, i) { return !hits.slice(0, i).some(function (o) { return o.keep && o.a < h.b && h.a < o.b; }) && (h.keep = true); }).sort(function (x, y) { return x.a - y.a; });
    kept.forEach(function (h, i) {
      if (items.some(function (x) { return x.f === h.f; })) return;
      var q = amount(ws.slice(prev, h.a), l), end = h.b, after = ws.slice(h.b, i + 1 < kept.length ? kept[i + 1].a : ws.length);
      if (!q && after.length > 1 && UNIT[after[1]] && value(after[0], l) !== undefined) { q = { v: value(after[0], l) * UNIT[after[1]], mass: true }; end += 2; }
      prev = end; len += h.n;
      var grams = !q ? h.f.portion : q.mass ? q.v : h.f.unit ? q.v * h.f.unit : h.f.portion;
      items.push({ f: h.f, grams: Math.max(1, Math.min(3000, Math.round(grams))) });
    });
    return { items: items, len: len };
  }
  function parse(text) {
    var other = L === 'pt' ? 'en' : 'pt', a = read(text, L), b = read(text, other);
    return b.len > a.len ? b.items : a.items; // quem escreve no outro idioma também é entendido
  }
  function waterIn(text) { // null: não fala de água; 0: fala, mas não diz quanto
    var ml = null, rest = [];
    norm(text).replace(/(\d),(\d)/g, '$1.$2').split(/[,;+]| e | com | and | with /).forEach(function (s, i) {
      if (!/\b(aguas?|water)\b/.test(s) || /agua de coco|agua tonica|coconut water|tonic water/.test(s)) { rest.push(s); return; }
      var w = words(s), q = amount(w, 'pt') || amount(w, 'en'), cup = /\b(copos?|glass(es)?|cups?)\b/.test(s) ? 250 : /\b(garrafas?|bottles?)\b/.test(s) ? 500 : 0;
      var v = q && q.mass ? q.v : cup ? (q ? q.v : 1) * cup : 0;
      ml = (ml || 0) + Math.min(5000, v);
    });
    return ml === null ? null : { ml: ml, only: !rest.join('').trim() };
  }
  var sum = function (items) { return items.reduce(function (s, x) { var k = x.grams / 100; s.kcal += x.f.kcal * k; s.p += x.f.p * k; s.c += x.f.c * k; s.g += x.f.g * k; return s; }, { kcal: 0, p: 0, c: 0, g: 0 }); };

  /* ---- telas ---- */
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root, host, meals = [], plate = [], busy = false, sheetFrom = null, toastId = 0, shown = 0, onLog = null, logged = 0;
  var $ = function (s) { return root.querySelector(s); };
  var mark = function (n) { if (window.nevyMark) window.nevyMark(n); };
  var find = function (n) { return foods.filter(function (f) { return f.pt === n; })[0]; };

  function build() {
    var now = new Date(), clock = now.getHours() + ':' + ('0' + now.getMinutes()).slice(-2), logo = '<div class="dm-logo" data-i18n-skip>nevy</div>';
    root.setAttribute('aria-label', t('screen'));
    root.innerHTML = '<div class="dm-bar" aria-hidden="true"><span>' + clock + '</span><svg viewBox="0 0 54 14" fill="#fff"><path d="M8 11.500 11.500 8a5 5 0 0 0-7 0ZM1.600 5.200a9 9 0 0 1 12.800 0L13 6.600a7 7 0 0 0-10 0Z"/><rect x="25" y="1" width="25" height="12" rx="3.800" fill="none" stroke="#fff" stroke-opacity=".5"/><rect x="27" y="3" width="18" height="8" rx="2"/><rect x="51.500" y="5" width="1.500" height="4" rx=".7" opacity=".5"/></svg></div>' +
      '<div class="dm-page dm-day on">' +
        '<button type="button" class="dm-pill dm-glass" data-a="set" aria-label="' + (L === 'en' ? 'settings and profile' : 'configurações e perfil') + '" style="left:28px;top:104px;width:102px;gap:16px">' + icon('gear') + icon('user') + '</button>' +
        '<div class="dm-logo" data-i18n-skip style="position:absolute;left:0;right:0;top:119px;text-align:center">nevy</div>' +
        '<div class="dm-pill dm-glass" style="right:27px;top:70px;width:101px">' + t('today') + '</div><div class="dm-pill dm-glass dm-cal" style="right:27px;top:147px;width:101px" aria-live="polite" aria-label="' + t('dayTotal') + '"><span class="kc">0kcal</span></div>' +
        '<div class="dm-list"><div class="rows"></div><form class="dm-form"><input type="text" maxlength="90" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="' + t('ask') + '" aria-label="' + t('ask') + '"><button class="dm-glass" aria-label="' + t('send') + '">' + icon('up') + '</button></form><p class="dm-hint" role="status"></p></div>' +
        '<button type="button" class="dm-round dm-glass" data-a="plus" aria-label="' + t('add') + '" style="position:absolute;left:29px;bottom:166px">' + icon('plus') + '</button><button type="button" class="dm-pill dm-glass dm-shoot" data-a="cam" style="left:99px;width:204px;height:58px;bottom:166px">' + icon('cam') + t('shoot') + '</button><button type="button" class="dm-round dm-glass" data-a="mic" aria-label="' + t('mic') + '" style="position:absolute;right:28px;bottom:166px">' + icon('mic') + '</button>' +
        '<button type="button" class="dm-macros dm-glass" data-a="macros" aria-expanded="false"><i class="fill"></i><span class="dm-more"><span style="overflow:hidden;display:block"><span class="bars"></span></span></span><span class="sum"></span></button>' +
        '<div class="dm-pill dm-glass dm-tabs"><button type="button" aria-current="page">' + t('diet') + '</button><button type="button" data-a="train">' + t('train') + '</button></div>' +
      '</div>' +
      '<div class="dm-page dm-cam">' + logo + '<p class="dm-say" role="status">' + t('aim') + '</p><div class="dm-view" role="img" aria-label="' + t('plate') + '" style="background-image:url(\'' + PLATE + '\')"></div><p class="dm-tip">' + t('aimP') + '</p><div class="dm-locks">' + ['code', 'label'].map(function (k) { return '<button type="button" class="dm-glass" data-a="locked" aria-disabled="true" aria-label="' + t(k) + ', ' + t('only') + '">' + icon(k) + '<span>' + t(k) + '<small>' + t('only') + '</small></span></button>'; }).join('') + '</div><button type="button" class="dm-round dm-glass back" data-a="home" aria-label="' + t('back') + '">' + icon('back') + '</button><button type="button" class="dm-pill dm-glass go" data-a="shoot">' + t('take') + icon('cam') + '</button></div>' +
      '<div class="dm-page dm-res"><div class="dm-scroll">' + logo + '<div class="dm-thumb" style="background-image:url(\'' + PLATE + '\')"></div><h3 tabindex="-1">' + t('found') + '</h3><p style="text-align:center;font-size:13px;color:#d9d9d9">' + t('edit') + '</p><div class="dm-box"></div><div class="foods" style="margin-top:12px"></div><p class="dm-how">' + t('why') + '</p></div><div class="dm-end"><button type="button" class="dm-round dm-glass" data-a="home" aria-label="' + t('close') + '" style="width:54px;height:54px">' + icon('x') + '</button><button type="button" class="dm-glass ok" data-a="log"></button></div></div>' +
      '<div class="dm-shade" data-a="unsheet"></div><div class="dm-sheet" role="dialog" aria-modal="true" tabindex="-1"></div><div class="dm-toast" role="status"></div>';
    draw(false); paintPlate();
  }

  function draw(fresh) {
    $('.rows').innerHTML = meals.map(function (m, i) {
      return '<button type="button" class="dm-meal' + (m.ml ? ' water' : '') + (fresh && i === meals.length - 1 ? ' new' : '') + '" data-meal="' + i + '"><span>' + esc(m.text) + '</span><b>' + (m.wait ? '<span class="dm-dots" aria-label="' + t('thinking') + '"></span>' : [m.items.length ? num(sum(m.items).kcal) + 'kcal' : '', m.ml ? liters(m.ml) : ''].filter(Boolean).join('<br>')) + '</b></button>';
    }).join('');
    var ok = meals.filter(function (m) { return !m.wait; }), s = sum([].concat.apply([], ok.map(function (m) { return m.items; }))), ml = ok.reduce(function (a, m) { return a + (m.ml || 0); }, 0);
    countTo(s.kcal);
    $('.sum').innerHTML = '<span>' + t('carb') + ': ' + num(s.c) + 'g ' + t('prot') + ': ' + num(s.p) + 'g ' + t('fat') + ': ' + num(s.g) + 'g</span>' + (ml ? '<em>' + liters(ml) + '</em>' : '');
    if (ml) $('.sum').style.fontSize = '13.5px'; else $('.sum').style.fontSize = '';
    $('.fill').style.width = Math.min(100, ml / GOAL.water * 100) + '%';
    var row = function (k, v, goal, u, color) { return '<span class="b"><span style="display:flex;justify-content:space-between;font-size:14px;margin-top:11px"><span>' + k + '</span><span>' + (u === 'L' ? liters(v) + '/2' + (L === 'en' ? '.' : ',') + '0L' : num(v) + '/' + num(goal) + u) + '</span></span><span style="display:block;height:5px;margin-top:5px;border-radius:9px;background:#515151;overflow:hidden"><i style="display:block;height:100%;border-radius:9px;width:' + Math.min(100, v / goal * 100) + '%;background:' + color + '"></i></span></span>'; };
    $('.bars').innerHTML = '<span style="display:block;padding:18px 20px 8px"><strong>' + t('macros') + '</strong>' + row(t('kcal'), s.kcal, GOAL.kcal, 'kcal', '#fff') + row(t('carbs'), s.c, GOAL.c, 'g', '#fff') + row(t('prots'), s.p, GOAL.p, 'g', '#fff') + row(t('fats'), s.g, GOAL.g, 'g', '#fff') + row(t('water'), ml, GOAL.water, 'L', '#7cc8f2') + '</span>';
  }
  function countTo(v) {
    var el = $('.kc'), from = shown, t0 = performance.now(); shown = v;
    var put = function (n) { el.textContent = num(n) + 'kcal'; el.style.fontSize = n >= 9999.5 ? '14px' : ''; };
    if (still || from === v) return put(v);
    (function f(now) { var u = Math.min(1, Math.max(0, now - t0) / 600); if (!el.isConnected || shown !== v) return; put(from + (v - from) * (1 - Math.pow(1 - u, 3))); if (u < 1) requestAnimationFrame(f); })(t0);
  }
  function hint(s) { $('.dm-hint').textContent = s || ''; if (s) bottom(); }
  function bottom() { var l = $('.dm-list'); l.scrollTo({ top: l.scrollHeight, behavior: still ? 'auto' : 'smooth' }); }
  function toast(s) { var e = $('.dm-toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toastId); toastId = setTimeout(function () { e.classList.remove('on'); }, 3200); }

  function add(m, slow) {
    if (meals.length >= 14) { toast(t('full')); return false; }
    meals.push(m); if (++logged === 3) mark('demo-3mais'); m.wait = slow && !still; draw(true); bottom();
    var done = function () { m.wait = false; if (meals.indexOf(m) >= 0) draw(false); if (onLog) onLog(); };
    if (m.wait) setTimeout(done, 750); else done();
    return true;
  }
  function submit(text, how) { // devolve true se virou refeição
    text = text.trim(); if (!text) return false;
    var w = waterIn(text), items = parse(text);
    if (!items.length && !w) { hint(t('unknown')); mark('demo-nao-conhece'); return false; }
    if (!items.length && !w.ml) { hint(t('noml')); return false; }
    hint('');
    if (!add({ text: text, items: items, ml: w ? w.ml : 0 }, true)) return false;
    if (items.length) mark(how || 'demo-texto'); if (w && w.ml) mark('demo-agua');
    return true;
  }

  function go(p) { root.querySelectorAll('.dm-page').forEach(function (e) { var on = e.classList.contains('dm-' + p); e.classList.toggle('on', on); e.inert = !on; }); }
  function sheet(html) { sheetFrom = document.activeElement; $('.dm-sheet').innerHTML = html; root.classList.add('sheet'); $('.dm-sheet').focus({ preventScroll: true }); }
  function unsheet() { if (!root.classList.contains('sheet')) return; root.classList.remove('sheet'); if (sheetFrom && sheetFrom.isConnected) sheetFrom.focus({ preventScroll: true }); }
  function paintPlate() {
    var s = sum(plate), row = function (k, v) { return '<div><span>' + k + '</span><span>' + num(v) + 'g</span></div>'; };
    $('.dm-box').innerHTML = '<div>' + t('macro') + '</div>' + row(t('prots'), s.p) + row(t('carbs'), s.c) + row(t('fats'), s.g);
    $('.ok').textContent = t('log') + ' · ' + num(s.kcal) + 'kcal';
    var box = $('.foods');
    if (box.children.length !== plate.length) box.innerHTML = plate.map(function (x, i) { var n = esc(x.f[L]); return '<div class="dm-food"><span>' + n + '</span><span class="dm-step"><button type="button" class="dm-glass" data-step="-1" data-i="' + i + '" aria-label="' + t('less') + ' ' + n + '">−</button><b aria-live="polite"></b><button type="button" class="dm-glass" data-step="1" data-i="' + i + '" aria-label="' + t('more') + ' ' + n + '">+</button></span></div>'; }).join('');
    box.querySelectorAll('b').forEach(function (b, i) { b.textContent = '~' + plate[i].grams + 'g'; });
  }
  function newPlate() { plate = [['brócolis', 100], ['cenoura', 50], ['carne moída', 100], ['arroz integral', 120], ['repolho', 150]].map(function (x) { return { f: find(x[0]), grams: x[1] }; }); $('.foods').innerHTML = ''; paintPlate(); }

  var ACT = {
    locked: function (b) { if (!busy) { toast(t('codeNote')); mark(b === $('.dm-locks button') ? 'demo-q-codigo' : 'demo-q-tabela'); } },
    set: function () { toast(t('setNote')); mark('demo-q-ajustes'); }, mic: function () { toast(t('micNote')); mark('demo-q-ditar'); }, train: function () { toast(t('trainNote')); mark('demo-q-treino'); },
    macros: function (b) { var o = b.classList.toggle('open'); b.setAttribute('aria-expanded', o); mark('demo-macros'); },
    plus: function () {
      sheet('<h3>' + t('quick') + '</h3><p>' + t('quickP') + '</p><button type="button" class="dm-opt dm-glass water" data-a="glass"><span>' + t('glass') + '</span><b>250ml</b></button>' + t('list').map(function (x) { return '<button type="button" class="dm-opt dm-glass" data-quick="' + esc(x) + '"><span>' + esc(x) + '</span><b>' + num(sum(parse(x)).kcal) + 'kcal</b></button>'; }).join(''));
    },
    glass: function () { unsheet(); if (add({ text: t('water'), items: [], ml: 250 })) mark('demo-agua'); },
    unsheet: unsheet, cam: function () { mark('demo-camera'); newPlate(); go('cam'); $('.go').focus({ preventScroll: true }); }, home: function () { go('day'); },
    shoot: function () {
      if (busy) return; busy = true; mark('demo-tirou'); $('.dm-cam').classList.add('scan'); $('.dm-say').textContent = t('seeing') + '…';
      setTimeout(function () { busy = false; if (!root.isConnected || !$('.dm-cam').classList.contains('on')) return; $('.dm-cam').classList.remove('scan'); $('.dm-say').textContent = t('aim'); $('.dm-scroll').scrollTop = 0; go('res'); $('.dm-res h3').focus({ preventScroll: true }); }, still ? 300 : 1700);
    },
    log: function () { go('day'); if (add({ text: t('plate'), items: plate })) mark('demo-foto'); },
    del: function (b) { mark('demo-apagou'); meals.splice(+b.dataset.i, 1); unsheet(); draw(false); }
  };
  function click(e) {
    var b = e.target.closest('[data-a],[data-meal],[data-quick],[data-step]'); if (!b || !root.contains(b)) return;
    if (b.dataset.a) return ACT[b.dataset.a](b);
    if (b.dataset.quick) { unsheet(); return submit(b.dataset.quick, 'demo-rapida'); }
    if (b.dataset.step) { mark('demo-ajustou'); var x = plate[+b.dataset.i]; x.grams = Math.max(0, Math.min(500, x.grams + 10 * b.dataset.step)); return paintPlate(); }
    var i = +b.dataset.meal, m = meals[i]; if (!m || m.wait) return; mark('demo-detalhe');
    sheet('<h3>' + esc(m.text) + '</h3>' + (m.items.length ? '<p>' + t('howP') + '</p>' : '') + '<div class="dm-lines">' + m.items.filter(function (y) { return y.grams; }).map(function (y) { return '<div><span>' + esc(y.f[L]) + '<br><small>' + y.grams + 'g</small></span><span>' + num(y.f.kcal * y.grams / 100) + 'kcal</span></div>'; }).join('') + (m.ml ? '<div><span>' + t('water') + '</span><span>' + liters(m.ml) + '</span></div>' : '') + '</div><button type="button" class="dm-opt dm-glass" data-a="del" data-i="' + i + '" style="justify-content:center">' + t('del') + '</button><button type="button" class="dm-opt dm-glass" data-a="unsheet" style="justify-content:center">' + t('close') + '</button>');
  }

  window.nevyDemo = {
    open: function (screen, done) {
      host = screen; onLog = done; index(); L = document.documentElement.lang === 'en' ? 'en' : 'pt';
      root = document.createElement('div'); root.className = 'dm'; root.setAttribute('role', 'group'); root.setAttribute('data-i18n-skip', '');
      host.appendChild(root); build(); newPlate(); go('day');
      root.addEventListener('click', click);
      root.addEventListener('submit', function (e) { e.preventDefault(); var i = $('.dm-form input'); if (submit(i.value)) { i.value = ''; $('.dm-form').classList.remove('has'); } });
      root.addEventListener('input', function (e) { $('.dm-form').classList.toggle('has', !!e.target.value.trim()); hint(''); });
      root.addEventListener('keydown', function (e) { if (e.key === 'Escape') unsheet(); });
      var fit = function () { root.style.transform = 'scale(' + host.offsetWidth / 402 + ')'; }; fit();
      if ('ResizeObserver' in window) new ResizeObserver(fit).observe(host);
      new MutationObserver(function () { var l = document.documentElement.lang === 'en' ? 'en' : 'pt'; if (l !== L) { L = l; root.classList.remove('sheet'); build(); newPlate(); go('day'); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
      mark('demo-abriu');
    },
    type: function (text) { // digita sozinho, letra por letra, a partir das sugestões de fora do aparelho
      if (busy) return; go('day'); unsheet();
      var i = $('.dm-form input'), n = 0; busy = true; i.value = ''; hint(''); bottom();
      (function k() { if (!i.isConnected) { busy = false; return; } if (still) n = text.length; i.value = text.slice(0, ++n); if (n < text.length) return setTimeout(k, 34); setTimeout(function () { busy = false; if (submit(text, 'demo-sugestao')) i.value = ''; }, 260); })();
    }
  };
})();
