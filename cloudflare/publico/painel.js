(() => {
  const $ = (id) => document.getElementById(id), API = '/api/painel/';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const nf = new Intl.NumberFormat('pt-BR'), pct = (a, b) => (b ? nf.format(Math.round(a / b * 1000) / 10) + '%' : '0%');
  const hex = (u) => [...u].map((b) => b.toString(16).padStart(2, '0')).join('');
  const code = (/^#criar=([0-9a-f]{64})$/.exec(location.hash) || [])[1];
  if (code) history.replaceState(null, '', '/metricspanel');
  let days = 30, rows = [];

  async function derive(pass, salt) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    return hex(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new Uint8Array(salt.match(/../g).map((h) => parseInt(h, 16))), iterations: 600000 }, k, 256)));
  }
  const post = (path, body) => fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });

  function login(text) {
    $('painel').hidden = true; $('entrar').hidden = false; $('msg').textContent = text || '';
    if (code) {
      $('entrar-h').textContent = 'crie sua senha'; $('entrar-p').textContent = 'pelo menos 12 letras. Uma frase curta funciona bem. Ela não é enviada: só você sabe qual é.';
      $('de-novo').hidden = false; $('senha').autocomplete = 'new-password'; document.querySelector('.main').textContent = 'criar e entrar';
    }
  }
  $('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pass = $('senha').value, btn = document.querySelector('.main'), say = (t) => { $('msg').textContent = t; };
    if (code && pass.length < 12) return say('use pelo menos 12 letras.');
    if (code && pass !== $('senha2').value) return say('as duas senhas estão diferentes.');
    btn.disabled = true; say('');
    try {
      let r;
      if (code) { const salt = hex(crypto.getRandomValues(new Uint8Array(16))); r = await post('criar', { code, salt, key: await derive(pass, salt) }); }
      else { const { sal } = await (await fetch(API + 'sal')).json(); if (!sal) { say('a senha ainda não foi criada. Use o link de criação.'); return; } r = await post('entrar', { key: await derive(pass, sal) }); }
      if (r.ok) { $('senha').value = $('senha2').value = ''; if (code) { location.reload(); return; } await load(); }
      else say(r.status === 401 ? 'senha incorreta.' : r.status === 403 ? 'este link já foi usado ou venceu.' : r.status === 429 ? 'muitas tentativas. Espere um minuto.' : 'não deu certo agora. Tente de novo.');
    } catch (err) { say('sem conexão. Tente de novo.'); } finally { btn.disabled = false; }
  });
  $('sair').addEventListener('click', async () => { await post('sair'); location.reload(); });

  /* gráficos: uma série cada, uma cor só, valor escrito ao lado */
  const NAMES = { iphone: 'iPhone', ipad: 'iPad', android: 'Android', mac: 'Mac', windows: 'Windows', linux: 'Linux', safari: 'Safari', chrome: 'Chrome', instagram: 'Instagram', whatsapp: 'WhatsApp', linkedin: 'LinkedIn', tiktok: 'TikTok', facebook: 'Facebook', edge: 'Edge', opera: 'Opera', samsung: 'Samsung', firefox: 'Firefox', direto: 'direto', outro: 'outro', como: 'como funciona', treino: 'treino', corrida: 'corrida', metas: 'metas', ipad_s: 'iPad', watch: 'Apple Watch', dia: 'no dia a dia', privacidade: 'privacidade', andamento: 'andamento', avisar: 'lista beta' };
  const name = (k) => NAMES[k] || k || 'não identificado';
  const day = (iso) => iso.slice(8) + '/' + iso.slice(5, 7);
  function card(title, body, hint) { const c = el('section', 'card'); c.append(el('h2', '', title)); if (hint) { const p = el('p', 'muted small', hint); p.style.margin = '-8px 0 12px'; c.append(p); } c.append(body); return c; }
  function bars(list, total, label = name) {
    const box = el('div'); if (!list.some((d) => d.n)) return el('p', 'empty', 'ainda sem dados neste período.');
    const max = Math.max(...list.map((d) => d.n));
    list.forEach((d) => { const r = el('div', 'row'), t = el('span', '', label(d.k)), tr = el('span'), i = el('i'), n = el('em', '', nf.format(d.n) + ' '); t.title = label(d.k); i.style.width = (d.n / max * 100) + '%'; tr.append(i); n.append(el('small', '', pct(d.n, total))); r.append(t, tr, n); box.append(r); });
    return box;
  }
  const tip = $('tip');
  function cols(list, label, ends) {
    const wrap = el('div'); if (!list.some((d) => d.n)) return el('p', 'empty', 'ainda sem dados neste período.');
    const max = Math.max(2, ...list.map((d) => d.n)), top = max + (max % 2), c = el('div', 'cols');
    list.forEach((d) => {
      const b = el('button'), i = el('i'), text = label(d); b.type = 'button'; b.setAttribute('aria-label', text); i.style.height = (d.n / top * 100) + '%'; b.append(i);
      const show = () => { tip.textContent = text; tip.hidden = false; const r = b.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = Math.max(8, r.bottom - d.n / top * r.height - tip.offsetHeight - 8) + 'px'; };
      b.addEventListener('pointerenter', show); b.addEventListener('focus', show); b.addEventListener('click', show); b.addEventListener('pointerleave', () => { tip.hidden = true; }); b.addEventListener('blur', () => { tip.hidden = true; }); c.append(b);
    });
    const ax = el('div', 'axis'); ends.forEach((t) => ax.append(el('span', '', t))); wrap.append(el('p', 'max', nf.format(top)), c, ax); return wrap;
  }
  addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });

  function draw(d) {
    const by = Object.fromEntries(d.visitas.map((v) => [v.k, v.n])), ins = Object.fromEntries(d.inscricoes.map((v) => [v.k, v.n]));
    const all = Array.from({ length: d.dias }, (_, i) => { const k = new Date(Date.parse(d.de + 'T12:00:00Z') + i * 864e5).toISOString().slice(0, 10); return { k, n: by[k] || 0, i: ins[k] || 0 }; });
    const total = all.reduce((s, x) => s + x.n, 0), news = all.reduce((s, x) => s + x.i, 0), f = d.funil;
    const time = d.tempo >= 60 ? Math.floor(d.tempo / 60) + 'min ' + (d.tempo % 60) + 's' : d.tempo + 's';
    $('tiles').replaceChildren(...[['visitas', nf.format(total), 'em ' + d.dias + ' dias'], ['na lista beta', nf.format(d.lista), nf.format(news) + (news === 1 ? ' nova' : ' novas') + ' no período'], ['inscrição', pct(f.inscreveu, f.visitas), 'das visitas à página inicial'], ['tempo na página', time, 'metade fica mais que isso']].map(([a, b, c]) => { const t = el('div', 'tile'); t.append(el('span', '', a), el('b', '', b), el('small', '', c)); return t; }));
    $('g-dias').replaceChildren(cols(all, (x) => `${day(x.k)}: ${nf.format(x.n)} visita${x.n === 1 ? '' : 's'}, ${nf.format(x.i)} inscriç${x.i === 1 ? 'ão' : 'ões'}`, [day(all[0].k), day(all[all.length >> 1].k), 'hoje']));
    const h = Object.fromEntries(d.hora.map((x) => [x.k, x.n])), hours = Array.from({ length: 24 }, (_, k) => ({ k, n: h[k] || 0 })), iosTotal = d.ios.reduce((s, x) => s + x.n, 0), br = d.estado.reduce((s, x) => s + x.n, 0);
    $('grid').replaceChildren(
      card('da visita à inscrição', bars([{ k: 'visitou', n: f.visitas }, { k: 'viu o formulário', n: f.viu }, { k: 'começou', n: f.comecou }, { k: 'se inscreveu', n: f.inscreveu }], f.visitas)),
      card('de onde vieram', bars(d.origem, total)),
      card('até onde leram', bars(d.secoes, f.visitas, (k) => (k === 'ipad' ? 'nevy no iPad' : name(k))), 'visitas que chegaram a cada parte, na ordem da página'),
      card('hora do dia', cols(hours, (x) => `${x.k}h: ${nf.format(x.n)} visita${x.n === 1 ? '' : 's'}`, ['0h', '6h', '12h', '18h', '23h'])),
      card('aparelho', bars(d.aparelho, total)), card('navegador', bars(d.navegador, total)),
      card('estado', bars(d.estado, br), 'só visitas do Brasil, estimado pela conexão'), card('país', bars(d.pais, total, (k) => { try { return new Intl.DisplayNames('pt-BR', { type: 'region' }).of(k.toUpperCase()); } catch (e) { return name(k); } })),
      card('versão do iOS', bars(d.ios, iosTotal, (k) => 'iOS ' + k), 'só quem abriu no Safari. O nevy pede iOS 26'));
  }
  async function load() {
    const r = await fetch(API + 'dados?dias=' + days); if (r.status === 401) return login(); if (!r.ok) return login('não deu para carregar agora. Recarregue a página.');
    draw(await r.json()); $('entrar').hidden = true; $('painel').hidden = false;
  }
  document.querySelectorAll('[data-dias]').forEach((b) => b.addEventListener('click', () => { days = +b.dataset.dias; document.querySelectorAll('[data-dias]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); load(); }));

  $('ver-lista').addEventListener('click', async () => {
    const box = $('lista'); if (box.firstChild) { box.replaceChildren(); $('baixar').hidden = true; $('ver-lista').textContent = 'mostrar e-mails'; return; }
    const r = await fetch(API + 'lista'); if (!r.ok) return login(); rows = (await r.json()).lista;
    $('ver-lista').textContent = 'esconder e-mails';
    if (!rows.length) return box.replaceChildren(el('p', 'empty', 'ninguém na lista ainda.'));
    const t = el('table'), head = el('tr'); ['e-mail', 'idioma', 'entrou em'].forEach((x) => head.append(el('th', '', x))); t.append(head);
    rows.forEach((x) => { const tr = el('tr'); [x.email, x.lang, new Date(x.created_at).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })].forEach((v) => tr.append(el('td', '', v))); t.append(tr); });
    box.replaceChildren(t); $('baixar').hidden = false;
  });
  $('baixar').addEventListener('click', () => {
    const safe = (v) => '"' + String(v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""') + '"';
    const a = el('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [['email', 'idioma', 'data'], ...rows.map((x) => [x.email, x.lang, x.created_at])].map((l) => l.map(safe).join(';')).join('\r\n')], { type: 'text/csv' })); a.download = 'lista-beta-nevy.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });

  if (code) login(); else load();
})();
