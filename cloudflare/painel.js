// painel do dono: métricas das visitas e a lista beta. A senha nunca chega aqui: o navegador a transforma (PBKDF2, 600 mil
// rodadas) e manda só o resultado, do qual guardamos o hash. A sessão é um cookie que o JavaScript da página não consegue ler.
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const rand = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const same = (a, b) => { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const KEY = /^[0-9a-f]{64}$/, DAYS = 7;
const json = (status, body, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra } });
const cookie = (v, age) => ({ 'Set-Cookie': `__Host-painel=${v}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${age}` });

const DIA = /^\d{4}-\d{2}-\d{2}$/;
const valid = (d) => typeof d === 'string' && DIA.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
const COLS = 'id, dia, hora, pagina, site, origem, utm_source, utm_medium, utm_campaign, pais, estado, aparelho, navegador, versao_ios, idioma, largura, carregou_ms, segundos, rolagem, secoes, acoes, resumos';

// zerar não apaga: as visitas vão para a lixeira e podem voltar por 30 dias. A lista beta nunca entra aqui.
async function lixeira(acao, d, env) {
  const sql = (s, ...v) => env.DB.prepare(s).bind(...v);
  if (acao === 'zerar') {
    const [de, ate] = d.tudo === true ? ['0001-01-01', '9999-12-31'] : [d.de, d.ate];
    if (!valid(de) || !valid(ate) || de > ate) return json(400, { ok: false });
    const lote = rand().slice(0, 16), P = 'FROM visitas WHERE dia BETWEEN ? AND ?';
    const r = await env.DB.batch([
      sql(`INSERT INTO lixeira (id, de, ate, n) SELECT ?, min(dia), max(dia), count(*) ${P} HAVING count(*) > 0`, lote, de, ate),
      sql(`INSERT INTO visitas_lixeira (lote, ${COLS}) SELECT ?, ${COLS} ${P}`, lote, de, ate),
      sql(`DELETE ${P}`, de, ate)
    ]);
    return json(200, { ok: true, vazio: r[0].meta.changes === 0 });
  }
  if (typeof d.id !== 'string' || !/^[0-9a-f]{16}$/.test(d.id)) return json(400, { ok: false });
  const fim = [sql('DELETE FROM visitas_lixeira WHERE lote = ?', d.id), sql('DELETE FROM lixeira WHERE id = ?', d.id)];
  if (acao === 'restaurar') fim.unshift(sql(`INSERT OR IGNORE INTO visitas (${COLS}) SELECT ${COLS} FROM visitas_lixeira WHERE lote = ?`, d.id));
  await env.DB.batch(fim);
  return json(200, { ok: true });
}

const get = (env, k) => env.DB.prepare('SELECT v FROM painel WHERE k = ?').bind(k).first('v');
async function session(request, env) {
  const token = (/(?:^|;\s*)__Host-painel=([0-9a-f]{64})/.exec(request.headers.get('Cookie') || '') || [])[1];
  if (!token) return null;
  const h = await sha(token);
  return (await env.DB.prepare("SELECT 1 AS ok FROM painel_sessao WHERE h = ? AND expira > datetime('now')").bind(h).first('ok')) ? h : null;
}
async function open(env) {
  const token = rand();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM painel_sessao WHERE expira <= datetime('now')"),
    env.DB.prepare(`INSERT INTO painel_sessao (h, expira) VALUES (?, datetime('now', '+${DAYS} days'))`).bind(await sha(token))
  ]);
  return json(200, { ok: true }, cookie(token, DAYS * 86400));
}

export async function painel(request, env, url, who) {
  const path = url.pathname.slice('/api/painel/'.length);
  if (request.method === 'POST') {
    if (request.headers.get('Origin') !== url.origin) return json(403, { ok: false });
    if (!(Number(request.headers.get('Content-Length')) <= 1000)) return json(413, { ok: false });
    if (path === 'sair') {
      const h = await session(request, env);
      if (h) await env.DB.prepare('DELETE FROM painel_sessao WHERE h = ?').bind(h).run();
      return json(200, { ok: true }, cookie('', 0));
    }
    if (['zerar', 'restaurar', 'apagar'].includes(path)) {
      if (!(await session(request, env))) return json(401, { ok: false });
      let d; try { d = await request.json(); } catch { return json(400, { ok: false }); }
      return d && typeof d === 'object' ? lixeira(path, d, env) : json(400, { ok: false });
    }
    const { success } = await env.LIMIT_PAINEL.limit({ key: who });
    if (!success) return json(429, { ok: false });
    let d; try { d = await request.json(); } catch { return json(400, { ok: false }); }
    if (!d || typeof d !== 'object' || !KEY.test(d.key || '')) return json(400, { ok: false });
    if (path === 'entrar') {
      const saved = await get(env, 'senha');
      return saved && same(await sha(d.key), saved) ? open(env) : json(401, { ok: false });
    }
    if (path === 'criar') { // link de uso único, com validade: serve para criar a senha ou trocar se esquecer
      if (typeof d.code !== 'string' || !/^[0-9a-f]{64}$/.test(d.code) || !/^[0-9a-f]{32}$/.test(d.salt || '')) return json(400, { ok: false });
      const used = await env.DB.prepare("DELETE FROM painel WHERE k = 'convite' AND v = ? AND expira > datetime('now')").bind(await sha(d.code)).run();
      if (used.meta.changes !== 1) return json(403, { ok: false });
      await env.DB.batch([
        env.DB.prepare("INSERT OR REPLACE INTO painel (k, v) VALUES ('senha', ?)").bind(await sha(d.key)),
        env.DB.prepare("INSERT OR REPLACE INTO painel (k, v) VALUES ('sal', ?)").bind(d.salt),
        env.DB.prepare('DELETE FROM painel_sessao')
      ]);
      return open(env);
    }
    return json(404, { ok: false });
  }
  if (request.method !== 'GET') return json(405, { ok: false });
  if (path === 'sal') return json(200, { sal: (await get(env, 'sal')) || '' });
  if (!(await session(request, env))) return json(401, { ok: false });

  if (path === 'lista') return json(200, { lista: (await env.DB.prepare('SELECT email, lang, created_at FROM beta_list ORDER BY created_at DESC LIMIT 5000').all()).results });
  if (path === 'lixeira') return json(200, { lixeira: (await env.DB.prepare('SELECT id, quando, de, ate, n FROM lixeira ORDER BY quando DESC LIMIT 100').all()).results });
  if (path !== 'dados') return json(404, { ok: false });

  const back = (n) => new Date(Date.now() - 3 * 3600e3 - n * 86400e3).toISOString().slice(0, 10); // horário de Brasília
  let from = url.searchParams.get('de'), to = url.searchParams.get('ate');
  if (from === 'tudo') { // as visitas ficam 12 meses
    to = back(0); from = (await env.DB.prepare("SELECT min(d) AS d FROM (SELECT min(dia) AS d FROM visitas UNION ALL SELECT min(date(created_at, '-3 hours')) FROM beta_list)").first('d')) || to;
    if (from < back(366)) from = back(366);
  }
  if (!valid(from) || !valid(to) || from > to || Date.parse(to) - Date.parse(from) > 400 * 86400e3) return json(400, { ok: false });
  const before = (n) => new Date(Date.parse(from + 'T12:00:00Z') + n * 86400e3).toISOString().slice(0, 10);
  const q = (sql) => env.DB.prepare(sql).bind(from, to);
  const top = (col, extra = '') => q(`SELECT ${col} AS k, count(*) AS n FROM visitas WHERE dia BETWEEN ?1 AND ?2 ${extra} GROUP BY 1 ORDER BY n DESC LIMIT 8`);
  const has = (list, v) => `sum(instr(',' || ${list} || ',', ',${v},') > 0)`;
  const SEC = ['testar', 'treino', 'aparelhos', 'dia', 'privacidade', 'avisar'];
  // demonstração ("experimente"): cada ação conta uma vez por visita
  const DEMO = ['abriu', 'texto', 'sugestao', 'rapida', 'agua', 'camera', 'tirou', 'ajustou', 'foto', 'detalhe', 'apagou', 'macros', '3mais', 'nao-conhece', 'q-codigo', 'q-tabela', 'q-ditar', 'q-treino', 'q-ajustes', 'lista'];
  const did = (v) => `instr(',' || acoes || ',', ',${v},') > 0`;
  const HOME = "AND pagina IN ('/', '/portfolio/nevy', '/portfolio/nevy.html')";
  const r = (await env.DB.batch([
    q("SELECT dia AS k, count(*) AS n FROM visitas WHERE dia BETWEEN ?1 AND ?2 GROUP BY dia"),
    q("SELECT date(created_at, '-3 hours') AS k, count(*) AS n FROM beta_list WHERE date(created_at, '-3 hours') BETWEEN ?1 AND ?2 GROUP BY 1"),
    env.DB.prepare('SELECT count(*) AS n FROM beta_list'),
    q(`SELECT count(*) AS visitas, ${has('secoes', 'avisar')} AS viu, ${has('acoes', 'form-comecou')} AS comecou, ${has('acoes', 'inscreveu')} AS inscreveu, ${has('acoes', 'lista-topo')} AS topo, ${has('acoes', 'lista-fim')} AS fim, ${SEC.map((s) => `${has('secoes', s)} AS s_${s}`).join(', ')} FROM visitas WHERE dia BETWEEN ?1 AND ?2 ${HOME}`),
    q(`SELECT segundos AS s FROM visitas WHERE dia BETWEEN ?1 AND ?2 ${HOME} ORDER BY segundos LIMIT 1 OFFSET (SELECT count(*) / 2 FROM visitas WHERE dia BETWEEN ?1 AND ?2 ${HOME})`),
    top("CASE WHEN utm_source <> '' THEN utm_source ELSE origem END", "AND origem <> 'interno'"), top('aparelho'), top('navegador'),
    top('estado', "AND pais = 'br' AND estado <> ''"), top('pais'), top('versao_ios', "AND versao_ios <> ''"),
    q('SELECT hora AS k, count(*) AS n FROM visitas WHERE dia BETWEEN ?1 AND ?2 GROUP BY hora'),
    env.DB.prepare('SELECT count(*) AS n FROM visitas'),
    q(`SELECT ${DEMO.map((k) => `sum(${did('demo-' + k)}) AS "${k}"`).join(', ')}, sum(${did('inscreveu')}) AS inscreveu, sum(${did('demo-texto')} OR ${did('demo-sugestao')} OR ${did('demo-rapida')}) AS refeicao FROM visitas WHERE dia BETWEEN ?1 AND ?2 AND ${did('demo-abriu')}`),
    env.DB.prepare('SELECT count(*) AS n FROM visitas WHERE dia BETWEEN ? AND ?').bind(before(-Math.round((Date.parse(to) - Date.parse(from)) / 86400e3) - 1), before(-1))
  ])).map((x) => x.results);
  const f = r[3][0] || {};
  return json(200, { de: from, ate: to, total: r[12][0].n, visitas: r[0], inscricoes: r[1], lista: r[2][0].n, funil: { visitas: f.visitas || 0, viu: f.viu || 0, comecou: f.comecou || 0, inscreveu: f.inscreveu || 0, topo: f.topo || 0, fim: f.fim || 0 }, demo: Object.fromEntries(Object.entries(r[13][0] || {}).map(([k, n]) => [k, n || 0])), antes: r[14][0].n, secoes: SEC.map((k) => ({ k, n: f['s_' + k] || 0 })), tempo: r[4][0] ? r[4][0].s : 0, origem: r[5], aparelho: r[6], navegador: r[7], estado: r[8], pais: r[9], ios: r[10], hora: r[11] });
}
