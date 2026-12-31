(() => {
  const $ = (id) => document.getElementById(id), API = '/api/painel/';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const nf = new Intl.NumberFormat('pt-BR'), pct = (a, b) => (b ? nf.format(Math.round(a / b * 1000) / 10) + '%' : '0%');
  const hex = (u) => [...u].map((b) => b.toString(16).padStart(2, '0')).join('');
  const code = (/^#criar=([0-9a-f]{64})$/.exec(location.hash) || [])[1];
  if (code) history.replaceState(null, '', '/metricspanel');
  let people = [], now = null, turn = 0;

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

  /* peças da tela: linha que enche, anel, colunas */
  const NAMES = { iphone: 'iPhone', ipad: 'iPad', android: 'Android', mac: 'Mac', windows: 'Windows', linux: 'Linux', safari: 'Safari', chrome: 'Chrome', instagram: 'Instagram', whatsapp: 'WhatsApp', linkedin: 'LinkedIn', tiktok: 'TikTok', facebook: 'Facebook', edge: 'Edge', opera: 'Opera', samsung: 'Samsung', firefox: 'Firefox', direto: 'direto', outro: 'outro', testar: 'experimente', como: 'como funciona', treino: 'treino', corrida: 'corrida', metas: 'metas', aparelhos: 'aparelhos', dia: 'no dia a dia', privacidade: 'privacidade', andamento: 'andamento', avisar: 'lista beta' };
  const name = (k) => NAMES[k] || k || 'não identificado', visits = (n) => nf.format(n) + (n === 1 ? ' visita' : ' visitas');
  const day = (iso) => iso.slice(8) + '/' + iso.slice(5, 7), none = () => el('p', 'vazio', 'ainda sem dados neste período.');
  const part = (title, hint, body) => { const f = document.createDocumentFragment(); f.append(el('h2', '', title)); if (hint) f.append(el('p', 'soft', hint)); f.append(body); return f; };
  const block = (...x) => { const d = el('div'); d.append(...x); return d; }, pair = (...x) => { const d = el('div', 'dupla'); d.append(...x); return d; };
  // a cápsula enche na proporção do total, e não da maior linha: metade cheia é metade das pessoas
  function rows(list, total, color = '', label = name) {
    if (!list.some((d) => d.n)) return none();
    const ul = el('ul', 'lin ' + color);
    list.forEach((d) => { const li = el('li', d.n ? '' : 'zero'), i = el('i'); i.dataset.w = Math.min(100, total ? d.n / total * 100 : 0) + '%'; li.append(i, el('span', '', label(d.k)), el('b', '', nf.format(d.n)), el('small', '', pct(d.n, total))); ul.append(li); });
    return ul;
  }
  function rings(list) {
    const box = el('div', 'aneis'), NS = 'http://www.w3.org/2000/svg';
    list.forEach(({ k, n, of, c, hint }) => {
      const a = el('div', 'anel'), d = el('div'), svg = document.createElementNS(NS, 'svg'), len = 2 * Math.PI * 52, p = of ? Math.min(1, n / of) : 0; svg.setAttribute('viewBox', '0 0 120 120'); svg.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < (p ? 2 : 1); i++) { const o = document.createElementNS(NS, 'circle'); o.setAttribute('cx', 60); o.setAttribute('cy', 60); o.setAttribute('r', 52); if (i) { o.style.strokeDasharray = len; o.style.strokeDashoffset = len; o.dataset.o = len * (1 - p); o.style.setProperty('--traco', c); } svg.append(o); }
      d.append(svg, el('b', '', nf.format(n))); const t = el('p', '', k); t.append(el('small', '', hint || pct(n, of))); a.append(d, t); box.append(a);
    });
    return box;
  }
  const tip = $('tip');
  function cols(list, label, ends) {
    if (!list.some((d) => d.n || d.i)) return none();
    const wrap = el('div', 'grafico'), max = Math.max(1, ...list.map((d) => d.n)), c = el('div', 'cols');
    list.forEach((d) => {
      const b = el('button', d.n ? '' : 'zero'), i = el('i'), text = label(d); b.type = 'button'; b.setAttribute('aria-label', text); i.dataset.h = (d.n / max * 88) + '%'; if (d.i) b.append(el('u')); b.append(i);
      const show = () => { tip.textContent = text; tip.hidden = false; const r = b.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = Math.max(8, i.getBoundingClientRect().top - tip.offsetHeight - 22) + 'px'; };
      b.addEventListener('pointerenter', show); b.addEventListener('focus', show); b.addEventListener('click', show); b.addEventListener('pointerleave', () => { tip.hidden = true; }); b.addEventListener('blur', () => { tip.hidden = true; }); c.append(b);
    });
    const ax = el('div', 'eixo'); ends.forEach((t) => ax.append(el('span', '', t))); wrap.append(c, ax); return wrap;
  }
  addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });
  const cover = (n, text, pill) => { const c = el('div', 'capa'); c.append(el('strong', '', nf.format(n)), el('span', '', text)); if (pill) c.append(el('em', '', pill)); return c; };
  const say = (html) => { const p = el('p', 'fala'); html.forEach((x) => p.append(typeof x === 'string' ? x : el('b', '', x[0]))); return p; };
  const put = (id, ...x) => document.querySelector('[data-tela="' + id + '"]').replaceChildren(...x.filter(Boolean));
  // enche as cápsulas, os anéis e as colunas da tela que está aberta
  const fill = () => requestAnimationFrame(() => requestAnimationFrame(() => { document.querySelectorAll('.tela:not([hidden]) [data-w]').forEach((e) => { e.style.width = e.dataset.w; }); document.querySelectorAll('.tela:not([hidden]) [data-h]').forEach((e) => { e.style.height = e.dataset.h; }); document.querySelectorAll('.tela:not([hidden]) [data-o]').forEach((e) => { e.style.strokeDashoffset = e.dataset.o; }); dispatchEvent(new Event('painel-mudou')); }));

  const BLUE = '127,147,245', SKY = '124,200,242', GOLD = '255,180,94', LEAF = '70,196,104';
  function draw(d) {
    const by = Object.fromEntries(d.visitas.map((v) => [v.k, v.n])), ins = Object.fromEntries(d.inscricoes.map((v) => [v.k, v.n]));
    const size = span(d.de, d.ate), one = size === 1, end = d.ate === today() ? 'hoje' : day(d.ate);
    const all = Array.from({ length: size }, (_, i) => { const k = plus(d.de, i); return { k, n: by[k] || 0, i: ins[k] || 0 }; });
    const total = all.reduce((s, x) => s + x.n, 0), news = all.reduce((s, x) => s + x.i, 0), f = d.funil, t = d.demo, sum = (l) => l.reduce((s, x) => s + x.n, 0);
    const time = d.tempo >= 60 ? Math.floor(d.tempo / 60) + 'min ' + (d.tempo % 60) + 's' : d.tempo + 's';
    const h = Object.fromEntries(d.hora.map((x) => [x.k, x.n])), hours = Array.from({ length: 24 }, (_, k) => ({ k, n: h[k] || 0 })), byHour = () => cols(hours, (x) => `${x.k}h: ${visits(x.n)}`, ['0h', '6h', '12h', '18h', '23h']);
    // mais de 3 meses: por semana, para as colunas não virarem um risco
    const weeks = size > 92 ? all.reduce((w, x, i) => { if (i % 7 === 0) w.push({ k: x.k, to: x.k, n: 0, i: 0 }); const l = w[w.length - 1]; l.n += x.n; l.i += x.i; l.to = x.k; return w; }, []) : null, list = weeks || all;
    const signs = (n) => nf.format(n) + (n === 1 ? ' inscrição' : ' inscrições');

    // resumo
    const diff = d.antes ? Math.round((total - d.antes) / d.antes * 100) : null, pill = diff === null ? null : diff === 0 ? 'igual ao anterior' : (diff > 0 ? '+' : '−') + nf.format(Math.abs(diff)) + '% que antes';
    const best = d.origem[0], phone = d.aparelho[0], peak = hours.reduce((a, x) => (x.n > a.n ? x : a), hours[0]);
    const chart = one ? byHour() : cols(list, (x) => `${x.to && x.to !== x.k ? day(x.k) + ' a ' + day(x.to) : day(x.k)}: ${visits(x.n)}, ${signs(x.i)}`, list.length > 2 ? [day(d.de), day(list[list.length >> 1].k), end] : [day(d.de), end]);
    if (!one && news) { const l = el('p', 'leg'); l.append(el('span', '', 'visitas'), el('span', '', weeks ? 'semana com inscrição' : 'dia com inscrição')); chart.append(l); }
    put('resumo', cover(total, total === 1 ? 'visita' : 'visitas', pill),
      total ? say([...(best ? ['a origem mais comum foi ', [name(best.k)], ' e o aparelho, ', [name(phone.k)], '. '] : []), 'o horário mais forte é ', [peak.k + 'h'], '. metade fica mais de ', [time], '.']) : null,
      part('visitas por ' + (one ? 'hora' : weeks ? 'semana' : 'dia'), '', chart),
      part('da visita à inscrição', 'só da página inicial.', f.visitas ? rings([{ k: 'viram a página', n: f.visitas, of: f.visitas, c: BLUE }, { k: 'foram até o fim', n: f.viu, of: f.visitas, c: SKY }, { k: 'começaram', n: f.comecou, of: f.visitas, c: GOLD }, { k: 'se inscreveram', n: f.inscreveu, of: f.visitas, c: LEAF }]) : none()),
      part('até onde leram', 'na ordem da página.', rows(d.secoes, f.visitas)),
      f.topo + f.fim ? part('onde se inscreveram', '', rows([{ k: 'na abertura da página', n: f.topo }, { k: 'no fim da página', n: f.fim }], f.topo + f.fim, 'folha', (k) => k)) : null);

    // experimente
    const open = t.abriu || 0, R = (l) => l.map(([k, n]) => ({ k, n: t[n] || 0 })), asked = R([['ler código de barras', 'q-codigo'], ['ler tabela nutricional', 'q-tabela'], ['ditar a refeição', 'q-ditar'], ['treino', 'q-treino'], ['perfil e ajustes', 'q-ajustes']]).sort((a, b) => b.n - a.n);
    put('teste', cover(open, open === 1 ? 'pessoa testou' : 'pessoas testaram', f.visitas ? pct(open, f.visitas) + ' das visitas' : null),
      open ? say(['de quem abriu o experimente, ', [pct(t.refeicao, open)], ' registrou uma refeição e ', [pct(t['3mais'], open)], ' registrou três ou mais. ', [nf.format(t.inscreveu)], t.inscreveu === 1 ? ' entrou na lista beta.' : ' entraram na lista beta.']) : say(['quando alguém tocar em experimentar no site, o que a pessoa fez aparece aqui.']),
      ...(open ? [
        part('o que registraram', '', rings([{ k: 'refeição escrita', n: t.refeicao, of: open, c: BLUE }, { k: 'foto do prato', n: t.foto, of: open, c: GOLD }, { k: 'água', n: t.agua, of: open, c: SKY }, { k: 'entraram na lista', n: t.inscreveu, of: open, c: LEAF }])),
        pair(block(part('como escreveram', '', rows(R([['digitaram', 'texto'], ['tocaram em uma sugestão', 'sugestao'], ['usaram refeição rápida', 'rapida'], ['escreveram algo que a demonstração não conhece', 'nao-conhece']]), open))),
          block(part('caminho da foto', '', rows(R([['abriram a câmera', 'camera'], ['tiraram a foto', 'tirou'], ['ajustaram as gramas', 'ajustou'], ['registraram', 'foto']]), open, 'laranja')))),
        pair(block(part('procuraram, mas só tem no app', 'o que mais despertou interesse.', rows(asked, open, 'vinho'))),
          block(part('mexeram no dia', '', rows(R([['abriram uma refeição', 'detalhe'], ['apagaram uma refeição', 'apagou'], ['abriram os macros', 'macros'], ['tocaram em entrar na lista', 'lista']]), open, 'folha'))))] : []));

    // público
    const br = sum(d.estado), ios = sum(d.ios), land = (k) => { try { return new Intl.DisplayNames('pt-BR', { type: 'region' }).of(k.toUpperCase()); } catch (e) { return name(k); } };
    put('publico', part('de onde vieram', '', rows(d.origem, total)), one ? null : part('hora do dia', '', byHour()),
      pair(block(part('aparelho', '', rows(d.aparelho, total, 'agua'))), block(part('navegador', '', rows(d.navegador, total, 'agua')))),
      pair(block(part('estado', 'só do Brasil, estimado pela conexão.', rows(d.estado, br, 'folha'))), block(part('país', '', rows(d.pais, total, 'folha', land)))),
      part('versão do iOS', 'só quem abriu no Safari. O nevy pede iOS 26.', rows(d.ios, ios, 'laranja', (k) => 'iOS ' + k)));

    // lista
    $('lista-topo').replaceChildren(cover(d.lista, d.lista === 1 ? 'pessoa na lista' : 'pessoas na lista', news ? '+' + nf.format(news) + ' no período' : null));

    now = { de: d.de, ate: d.ate, n: total, total: d.total }; $('zerar').disabled = !d.total;
    $('faixa').textContent = one ? full(d.de) : full(d.de) + ' a ' + full(d.ate);
    $('antes').disabled = $('periodo').value === 'tudo'; $('depois').disabled = d.ate >= today(); fill();
  }
  // abas de baixo, como dieta e treino no app
  const tabs = [...document.querySelectorAll('[data-aba]')];
  function show(id, keep) {
    tabs.forEach((b, i) => { const on = b.dataset.aba === id; if (on) { b.setAttribute('aria-current', 'page'); document.querySelector('.marca').style.transform = 'translateX(' + i * 100 + '%)'; } else b.removeAttribute('aria-current'); });
    document.querySelectorAll('.tela').forEach((s) => { s.hidden = s.dataset.tela !== id; }); if (!keep) scrollTo(0, 0); fill();
  }
  tabs.forEach((b) => b.addEventListener('click', () => { history.replaceState(null, '', '#' + b.dataset.aba); show(b.dataset.aba); }));
  const first = location.hash.slice(1); if (tabs.some((b) => b.dataset.aba === first)) show(first, true);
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
      const left = Math.max(0, Math.ceil(30 - (Date.now() - when) / 864e5)), back = el('button', 'brilho verde', 'restaurar'), del = el('button', '', 'apagar de vez'); back.type = del.type = 'button';
      info.append(el('small', '', 'zerado em ' + when.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + '. ' + (left === 1 ? 'Some em 1 dia.' : left ? 'Some em ' + left + ' dias.' : 'Some hoje.')));
      back.addEventListener('click', () => { back.disabled = del.disabled = true; act('restaurar', { id: x.id }, count(x.n) + (x.n === 1 ? ' voltou' : ' voltaram') + ' para o painel.'); });
      let sure = 0;
      del.addEventListener('click', () => { if (!sure) { del.textContent = 'apagar mesmo? não volta'; sure = setTimeout(() => { sure = 0; del.textContent = 'apagar de vez'; }, 5000); return; } clearTimeout(sure); back.disabled = del.disabled = true; act('apagar', { id: x.id }, 'apagado de vez.'); });
      row.append(info, back, del); return row;
    }) : [el('p', 'vazio', 'a lixeira está vazia.')]));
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
    const d = await r.json(); if (mine !== turn) return; const start = $('painel').hidden; $('entrar').hidden = true; $('painel').hidden = false; draw(d); if (start) trash();
  }
  $('ver-lista').addEventListener('click', async () => {
    const box = $('lista'); if (box.firstChild) { box.replaceChildren(); $('baixar').hidden = true; $('ver-lista').textContent = 'mostrar e-mails'; fill(); return; }
    const r = await fetch(API + 'lista'); if (!r.ok) return login(); people = (await r.json()).lista;
    $('ver-lista').textContent = 'esconder e-mails';
    if (!people.length) return box.replaceChildren(el('p', 'vazio', 'ninguém na lista ainda.'));
    const ul = el('ul', 'lin'); people.forEach((x) => { const li = el('li'); li.append(el('span', '', x.email), el('small', '', x.lang + ' · ' + new Date(x.created_at).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }))); ul.append(li); });
    box.replaceChildren(ul); $('baixar').hidden = false; fill();
  });
  $('baixar').addEventListener('click', () => {
    const safe = (v) => '"' + String(v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""') + '"';
    const a = el('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [['email', 'idioma', 'data'], ...people.map((x) => [x.email, x.lang, x.created_at])].map((l) => l.map(safe).join(';')).join('\r\n')], { type: 'text/csv' })); a.download = 'lista-beta-nevy.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });

  if (code) login(); else load();
})();
