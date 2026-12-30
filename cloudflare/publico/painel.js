(() => {
  const $ = (id) => document.getElementById(id), API = '/api/painel/';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const nf = new Intl.NumberFormat('pt-BR'), pct = (a, b) => (b ? nf.format(Math.round(a / b * 1000) / 10) + '%' : '0%');
  const hex = (u) => [...u].map((b) => b.toString(16).padStart(2, '0')).join('');
  const code = (/^#criar=([0-9a-f]{64})$/.exec(location.hash) || [])[1];
  if (code) history.replaceState(null, '', '/metricspanel');
  let rows = [], now = null, turn = 0;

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
  const NAMES = { iphone: 'iPhone', ipad: 'iPad', android: 'Android', mac: 'Mac', windows: 'Windows', linux: 'Linux', safari: 'Safari', chrome: 'Chrome', instagram: 'Instagram', whatsapp: 'WhatsApp', linkedin: 'LinkedIn', tiktok: 'TikTok', facebook: 'Facebook', edge: 'Edge', opera: 'Opera', samsung: 'Samsung', firefox: 'Firefox', direto: 'direto', outro: 'outro', testar: 'demonstração', como: 'como funciona', treino: 'treino', corrida: 'corrida', metas: 'metas', ipad_s: 'iPad', watch: 'Apple Watch', dia: 'no dia a dia', privacidade: 'privacidade', andamento: 'andamento', avisar: 'lista beta' };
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
    const size = span(d.de, d.ate), one = size === 1, end = d.ate === today() ? 'hoje' : day(d.ate);
    const all = Array.from({ length: size }, (_, i) => { const k = plus(d.de, i); return { k, n: by[k] || 0, i: ins[k] || 0 }; });
    const total = all.reduce((s, x) => s + x.n, 0), news = all.reduce((s, x) => s + x.i, 0), f = d.funil;
    const time = d.tempo >= 60 ? Math.floor(d.tempo / 60) + 'min ' + (d.tempo % 60) + 's' : d.tempo + 's';
    $('tiles').replaceChildren(...[['visitas', nf.format(total), one ? 'neste dia' : 'em ' + size + ' dias'], ['na lista beta', nf.format(d.lista), nf.format(news) + (news === 1 ? ' nova' : ' novas') + ' no período'], ['inscrição', pct(f.inscreveu, f.visitas), 'das visitas à página inicial'], ['tempo na página', time, 'metade fica mais que isso']].map(([a, b, c]) => { const t = el('div', 'tile'); t.append(el('span', '', a), el('b', '', b), el('small', '', c)); return t; }));
    const h = Object.fromEntries(d.hora.map((x) => [x.k, x.n])), hours = Array.from({ length: 24 }, (_, k) => ({ k, n: h[k] || 0 })), iosTotal = d.ios.reduce((s, x) => s + x.n, 0), br = d.estado.reduce((s, x) => s + x.n, 0);
    const visits = (n) => nf.format(n) + (n === 1 ? ' visita' : ' visitas'), byHour = () => cols(hours, (x) => `${x.k}h: ${visits(x.n)}`, ['0h', '6h', '12h', '18h', '23h']);
    // um dia: por hora. Mais de 3 meses: por semana, para as barras não virarem um risco
    const weeks = size > 92 ? all.reduce((w, x, i) => { if (i % 7 === 0) w.push({ k: x.k, to: x.k, n: 0, i: 0 }); const l = w[w.length - 1]; l.n += x.n; l.i += x.i; l.to = x.k; return w; }, []) : null, list = weeks || all;
    $('t-dias').textContent = 'visitas por ' + (one ? 'hora' : weeks ? 'semana' : 'dia');
    $('g-dias').replaceChildren(one ? byHour() : cols(list, (x) => `${x.to && x.to !== x.k ? day(x.k) + ' a ' + day(x.to) : day(x.k)}: ${visits(x.n)}, ${nf.format(x.i)} inscriç${x.i === 1 ? 'ão' : 'ões'}`, list.length > 2 ? [day(d.de), day(list[list.length >> 1].k), end] : [day(d.de), end]));
    now = { de: d.de, ate: d.ate, n: total, total: d.total }; $('zerar').disabled = !d.total;
    $('faixa').textContent = one ? full(d.de) : full(d.de) + ' a ' + full(d.ate);
    $('antes').disabled = $('periodo').value === 'tudo'; $('depois').disabled = d.ate >= today();
    $('grid').replaceChildren(
      card('da visita à inscrição', bars([{ k: 'visitou', n: f.visitas }, { k: 'viu o formulário', n: f.viu }, { k: 'começou', n: f.comecou }, { k: 'se inscreveu', n: f.inscreveu }], f.visitas)),
      card('de onde vieram', bars(d.origem, total)),
      card('até onde leram', bars(d.secoes, f.visitas, (k) => (k === 'ipad' ? 'nevy no iPad' : name(k))), 'visitas que chegaram a cada parte, na ordem da página'),
      d.demo ? card('demonstração', bars(d.demo, f.visitas, (k) => k), 'visitas que usaram o nevy de teste na página') : '',
      ...(one ? [] : [card('hora do dia', byHour())]),
      card('aparelho', bars(d.aparelho, total)), card('navegador', bars(d.navegador, total)),
      card('estado', bars(d.estado, br), 'só visitas do Brasil, estimado pela conexão'), card('país', bars(d.pais, total, (k) => { try { return new Intl.DisplayNames('pt-BR', { type: 'region' }).of(k.toUpperCase()); } catch (e) { return name(k); } })),
      card('versão do iOS', bars(d.ios, iosTotal, (k) => 'iOS ' + k), 'só quem abriu no Safari. O nevy pede iOS 26'));
  }
  /* período: sempre pelo dia de Brasília */
  const today = () => new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
  const plus = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const span = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5) + 1;
  const full = (iso) => day(iso) + '/' + iso.slice(0, 4);
  function range() {
    const v = $('periodo').value, t = today(), m = t.slice(0, 8) + '01';
    if (v === 'tudo') return ['tudo', t];
    if (v === 'datas') return [$('de').value, $('ate').value];
    if (v === 'ontem') return [plus(t, -1), plus(t, -1)];
    if (v === 'semana') return [plus(t, -((new Date(t + 'T12:00:00Z').getUTCDay() + 6) % 7)), t]; // começa na segunda
    if (v === 'mes') return [m, t];
    if (v === 'mes-1') { const end = plus(m, -1); return [end.slice(0, 8) + '01', end]; }
    if (v === 'ano') return [t.slice(0, 5) + '01-01', t];
    return [plus(t, v === 'hoje' ? 0 : 1 - Number(v)), t];
  }
  function pick(de, ate) { $('de').value = de; $('ate').value = ate; $('periodo').value = 'datas'; $('datas').hidden = false; load(); }
  function walk(dir) { // anda um período do mesmo tamanho; mês cheio anda de mês em mês
    if (!now) return;
    const month = now.de.endsWith('-01') && (plus(now.ate, 1).endsWith('-01') || $('periodo').value === 'mes');
    if (month) { const de = dir < 0 ? plus(now.de, -1).slice(0, 8) + '01' : plus(now.de, 32).slice(0, 8) + '01', end = plus(plus(de, 32).slice(0, 8) + '01', -1); return pick(de, end > today() ? today() : end); }
    const n = span(now.de, now.ate) * dir, ate = plus(now.ate, n); pick(plus(now.de, n), ate > today() ? today() : ate);
  }
  $('antes').addEventListener('click', () => walk(-1)); $('depois').addEventListener('click', () => walk(1));
  $('periodo').addEventListener('change', () => { const own = $('periodo').value === 'datas'; if (own && now) { $('de').value = now.de; $('ate').value = now.ate; } $('datas').hidden = !own; load(); });
  ['de', 'ate'].forEach((id) => $(id).addEventListener('change', () => load()));

  /* zerar e lixeira */
  const count = (n) => nf.format(n) + (n === 1 ? ' visita' : ' visitas'), note = (t) => { $('aviso').textContent = t; };
  async function act(path, body, done) {
    let r; try { r = await post(path, body); } catch (e) { return note('sem conexão. Nada foi alterado.'); }
    if (r.status === 401) return login(); if (!r.ok) return note('não deu certo agora. Tente de novo.');
    await Promise.all([load(), trash()]); note(done);
  }
  async function trash() {
    const r = await fetch(API + 'lixeira'); if (!r.ok) return;
    const { lixeira } = await r.json();
    $('lixeira').replaceChildren(...(lixeira.length ? lixeira.map((x) => {
      const row = el('div', 'lote'), info = el('div', '', count(x.n) + (x.de === x.ate ? ' de ' + full(x.de) : ' de ' + full(x.de) + ' a ' + full(x.ate))), when = new Date(x.quando.replace(' ', 'T') + 'Z');
      const left = Math.max(0, Math.ceil(30 - (Date.now() - when) / 864e5)), back = el('button', '', 'restaurar'), del = el('button', '', 'apagar de vez'); back.type = del.type = 'button';
      info.append(el('small', '', 'zerado em ' + when.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + '. ' + (left === 1 ? 'Some em 1 dia.' : left ? 'Some em ' + left + ' dias.' : 'Some hoje.')));
      back.addEventListener('click', () => { back.disabled = del.disabled = true; act('restaurar', { id: x.id }, count(x.n) + (x.n === 1 ? ' voltou' : ' voltaram') + ' para o painel.'); });
      let sure = 0;
      del.addEventListener('click', () => { if (!sure) { del.textContent = 'apagar mesmo? não volta'; sure = setTimeout(() => { sure = 0; del.textContent = 'apagar de vez'; }, 5000); return; } clearTimeout(sure); back.disabled = del.disabled = true; act('apagar', { id: x.id }, 'apagado de vez.'); });
      row.append(info, back, del); return row;
    }) : [el('p', 'empty', 'a lixeira está vazia.')]));
  }
  const ask = $('confirma');
  $('zerar').addEventListener('click', () => {
    if (!now) return; note('');
    $('o-periodo').textContent = 'só o período na tela: ' + (now.de === now.ate ? full(now.de) : day(now.de) + ' a ' + day(now.ate)) + ' (' + count(now.n) + ')'; $('o-tudo').textContent = 'todas as visitas (' + count(now.total) + ')';
    const [p, t] = ask.querySelectorAll('input'); p.disabled = !now.n; (now.n ? p : t).checked = true; ask.returnValue = ''; ask.showModal();
  });
  ask.addEventListener('close', () => {
    if (ask.returnValue !== 'sim') return; const all = ask.querySelector('input:checked').value === 'tudo';
    act('zerar', all ? { tudo: true } : { de: now.de, ate: now.ate }, count(all ? now.total : now.n) + ' na lixeira.');
  });

  async function load() {
    const [de, ate] = range(), mine = ++turn;
    if (!de || !ate || (de !== 'tudo' && (de > ate || span(de, ate) > 400))) { $('faixa').textContent = !de || !ate ? 'escolha as duas datas.' : de > ate ? 'a primeira data precisa vir antes da segunda.' : 'escolha até 400 dias.'; return; }
    const r = await fetch(API + 'dados?de=' + de + '&ate=' + ate); if (mine !== turn) return; if (r.status === 401) return login(); if (!r.ok) return login('não deu para carregar agora. Recarregue a página.');
    try { localStorage.setItem('tr-sem-medicao', '1'); } catch (e) {} // quem abre o painel é o dono: as visitas deste navegador não contam
    const d = await r.json(); if (mine !== turn) return; draw(d); if ($('painel').hidden) trash(); $('entrar').hidden = true; $('painel').hidden = false;
  }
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
