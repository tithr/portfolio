// site do nevy na Cloudflare. Os arquivos da página saem direto dos assets; aqui ficam a lista beta (/api/lista) e a medição anônima (/api/visita).
// Guarda e-mail, idioma, texto aceito e data. O IP serve só para limitar envios e não é gravado.
import { confirmation } from './email.js';
import { visita, limpar } from './visita.js';

const ORIGINS = ['https://tithr.github.io'];
const CONSENT = 'v1: tenho 18 anos ou mais e aceito receber e-mails sobre a beta do nevy. Posso sair da lista quando quiser.';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default {
  scheduled: (event, env, ctx) => ctx.waitUntil(limpar(env)),

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/lista' && url.pathname !== '/api/visita') return env.ASSETS.fetch(request);

    const origin = request.headers.get('Origin') || '';
    const allowed = origin === url.origin || ORIGINS.includes(origin);
    const headers = { 'Content-Type': 'application/json', Vary: 'Origin', ...(allowed && { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' }) };
    const reply = (status) => new Response(JSON.stringify({ ok: status === 200 }), { status, headers });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return reply(405);
    if (!allowed) return reply(403);
    if (url.pathname === '/api/visita') {
      const { success } = await env.LIMIT_VISITA.limit({ key: request.headers.get('CF-Connecting-IP') || 'x' });
      if (!success) return reply(429);
      try { return reply(await visita(request, env)); } catch { return reply(500); }
    }

    const { success } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'x' });
    if (!success) return reply(429);

    const text = await request.text();
    if (text.length > 1000) return reply(413);
    let data;
    try { data = JSON.parse(text); } catch { return reply(400); }
    if (!data || typeof data !== 'object') return reply(400);
    if (data.site) return reply(200); // campo escondido: só robô preenche
    const email = String(data.email || '').trim().toLowerCase();
    const lang = data.lang === 'en' ? 'en' : 'pt';
    if (email.length > 254 || !EMAIL.test(email) || data.consent !== true) return reply(400);

    let isNew;
    try {
      // quem já está na lista recebe a mesma resposta, para não revelar quem se inscreveu
      const r = await env.DB.prepare('INSERT INTO beta_list (email, lang, consent_text) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING').bind(email, lang, CONSENT).run();
      isNew = r.meta.changes === 1;
    } catch { return reply(500); }

    // confirmação: uma por endereço, só na primeira inscrição. Liga sozinha quando houver domínio (EMAIL e MAIL_FROM).
    if (isNew && env.EMAIL && env.MAIL_FROM) {
      ctx.waitUntil(env.EMAIL.send({ from: env.MAIL_FROM, to: email, ...confirmation(lang) }).catch((e) => console.error('confirmação não enviada', e.code || e.message)));
    }
    return reply(200);
  }
};
