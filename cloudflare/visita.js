// medição anônima da landing. Uma linha por visita, com dia e hora cheia (sem minuto), estado e tipo de aparelho.
// Não grava IP, cidade, user agent nem nada que ligue a visita ao e-mail da lista beta.
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const str = (v, n = 60) => String(v ?? '').toLowerCase().replace(/[^\p{L}\p{N} ._\/-]/gu, '').slice(0, n);
const num = (v, max) => Math.max(0, Math.min(max, Math.round(Number(v)) || 0));
const list = (v) => (Array.isArray(v) ? v : []).slice(0, 20).map((x) => str(x, 24)).filter(Boolean).join(',');

export function device(ua, touch) {
  const os = /iPhone/.test(ua) ? 'iphone' : /iPad/.test(ua) || (/Macintosh/.test(ua) && touch) ? 'ipad' : /Android/.test(ua) ? 'android' : /Macintosh/.test(ua) ? 'mac' : /Windows/.test(ua) ? 'windows' : /Linux|CrOS/.test(ua) ? 'linux' : 'outro';
  const app = /Instagram/.test(ua) ? 'instagram' : /WhatsApp/.test(ua) ? 'whatsapp' : /LinkedInApp/.test(ua) ? 'linkedin' : /TikTok|musical_ly|BytedanceWebview/.test(ua) ? 'tiktok' : /FBAN|FBAV/.test(ua) ? 'facebook' : /Edg/.test(ua) ? 'edge' : /OPR|Opera/.test(ua) ? 'opera' : /SamsungBrowser/.test(ua) ? 'samsung' : /Firefox|FxiOS/.test(ua) ? 'firefox' : /Chrome|CriOS/.test(ua) ? 'chrome' : /Safari/.test(ua) ? 'safari' : 'outro';
  // no Safari do iPhone a versão do navegador acompanha a do iOS; serve para saber quem já pode usar o nevy
  const v = (os === 'iphone' || os === 'ipad') && app === 'safari' ? (ua.match(/Version\/(\d+)/) || [])[1] || '' : '';
  return { os, app, v };
}

export async function visita(request, env) {
  const text = await request.text();
  if (text.length > 2000) return 413;
  let d; try { d = JSON.parse(text); } catch { return 400; }
  if (!d || typeof d !== 'object' || !ID.test(d.id)) return 400;
  const ua = request.headers.get('User-Agent') || '';
  if (/bot|crawl|spider|headless|preview|lighthouse/i.test(ua)) return 200;
  if (d.t === 'inicio') {
    // teto por dia: uma enxurrada de visitas falsas não pode gastar a cota de gravação da lista beta
    const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
    if (((await env.DB.prepare('SELECT n FROM visitas_dia_total WHERE dia = ?').bind(hoje).first('n')) || 0) >= 8000) return 200;
    await env.DB.prepare('INSERT INTO visitas_dia_total (dia, n) VALUES (?, 1) ON CONFLICT(dia) DO UPDATE SET n = n + 1').bind(hoje).run();
    const cf = request.cf || {}, now = new Date(Date.now() - 3 * 3600e3).toISOString(), { os, app, v } = device(ua, d.touch === true); // horário de Brasília
    await env.DB.prepare(`INSERT INTO visitas (id, dia, hora, pagina, site, origem, utm_source, utm_medium, utm_campaign, pais, estado, aparelho, navegador, versao_ios, idioma, largura, carregou_ms)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING`)
      .bind(d.id, now.slice(0, 10), Number(now.slice(11, 13)), str(d.page), str(d.site), str(d.ref) || 'direto', str(d.src), str(d.med), str(d.camp), str(cf.country, 2), str(cf.region, 40), os, app, v, str(d.lang, 5), num(d.w, 9999), num(d.load, 60000)).run();
  } else if (d.t === 'fim') {
    await env.DB.prepare('UPDATE visitas SET segundos = max(segundos, ?), rolagem = max(rolagem, ?), secoes = ?, acoes = ?, resumos = resumos + 1 WHERE id = ? AND resumos < 20')
      .bind(num(d.secs, 7200), num(d.scroll, 100), list(d.seen), list(d.acts), d.id).run();
  } else return 400;
  return 200;
}

// guarda as visitas por 12 meses e o que está na lixeira do painel por 30 dias
export const limpar = (env) => env.DB.batch([
  "DELETE FROM visitas WHERE dia < date('now', '-12 months')",
  "DELETE FROM visitas_lixeira WHERE dia < date('now', '-12 months') OR lote IN (SELECT id FROM lixeira WHERE quando < datetime('now', '-30 days'))",
  "DELETE FROM lixeira WHERE quando < datetime('now', '-30 days')"
].map((s) => env.DB.prepare(s)));
