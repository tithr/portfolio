// site do nevy na Cloudflare. Os arquivos da página saem direto dos assets; aqui ficam a lista beta (/api/lista) e a medição anônima (/api/visita).
// Guarda e-mail, idioma, texto aceito e data. O IP serve só para limitar envios e não é gravado.
import { confirmation } from './email.js';
import { visita, limpar } from './visita.js';
import { painel } from './painel.js';

const ORIGINS = ['https://tithr.github.io'];
const CONSENT = 'v1: tenho 18 anos ou mais e aceito receber e-mails sobre a beta do nevy. Posso sair da lista quando quiser.';
// a mesma regra está em lp-lista.js. só caracteres comuns de e-mail, começando por letra, número ou _ (evita fórmula ao abrir a lista numa planilha)
const EMAIL = /^[a-z0-9_][a-z0-9._%+'-]{0,63}@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;
const HOSTS = ['nevy.pages.dev', 'nevy.tithr.workers.dev', 'tithr.github.io'];

// IPv6: um mesmo aparelho troca de endereço dentro do /64, então o limite conta o bloco
const who = (request) => { const ip = request.headers.get('CF-Connecting-IP') || 'x'; return ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip; };

// Turnstile: confirma no servidor que o envio veio de uma pessoa, no formulário certo
async function human(token, request, env) {
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET); body.append('response', token); body.append('remoteip', request.headers.get('CF-Connecting-IP') || '');
  const r = await (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body, signal: AbortSignal.timeout(8000) })).json();
  return r.success === true && r.action === 'lista' && HOSTS.includes(r.hostname);
}

export default {
  scheduled: (event, env, ctx) => ctx.waitUntil(limpar(env)),

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/painel/')) { try { return await painel(request, env, url, who(request)); } catch (e) { console.error('painel', e.message); return new Response('{"ok":false}', { status: 500 }); } }
    if (url.pathname !== '/api/lista' && url.pathname !== '/api/visita') return env.ASSETS.fetch(request);

    const origin = request.headers.get('Origin') || '';
    const allowed = origin === url.origin || ORIGINS.includes(origin);
    const headers = { 'Content-Type': 'application/json', Vary: 'Origin', ...(allowed && { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' }) };
    const reply = (status, extra) => new Response(JSON.stringify({ ok: status === 200, ...extra }), { status, headers });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return reply(405);
    if (!allowed) return reply(403);
    if (!(Number(request.headers.get('Content-Length')) <= 4096)) return reply(413);
    if (url.pathname === '/api/visita') {
      const { success } = await env.LIMIT_VISITA.limit({ key: who(request) });
      if (!success) return reply(429);
      try { return reply(await visita(request, env)); } catch { return reply(500); }
    }

    const { success } = await env.LIMIT.limit({ key: who(request) });
    if (!success) return reply(429);

    const text = await request.text();
    if (text.length > 4096) return reply(413);
    let data;
    try { data = JSON.parse(text); } catch { return reply(400); }
    if (!data || typeof data !== 'object') return reply(400);
    if (data.site) return reply(200); // campo escondido: só robô preenche
    const email = String(data.email || '').trim().toLowerCase();
    const lang = data.lang === 'en' ? 'en' : 'pt';
    if (email.length > 254 || !EMAIL.test(email) || data.consent !== true) return reply(400);

    try { if (!(await human(data.token, request, env))) return reply(403); } catch { return reply(503); }

    let isNew;
    try {
      // um cadastro por e-mail; quem já está na lista é avisado na página. O Turnstile e o limite por IP dificultam usar isso para descobrir inscritos
      const r = await env.DB.prepare('INSERT INTO beta_list (email, lang, consent_text) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING').bind(email, lang, CONSENT).run();
      isNew = r.meta.changes === 1;
    } catch { return reply(500); }

    // confirmação: uma por endereço, só na primeira inscrição. Liga sozinha quando houver domínio (EMAIL e MAIL_FROM).
    if (isNew && env.EMAIL && env.MAIL_FROM) {
      ctx.waitUntil(env.EMAIL.send({ from: env.MAIL_FROM, to: email, ...confirmation(lang) }).catch((e) => console.error('confirmação não enviada', e.code || e.message)));
    }
    return reply(200, isNew ? {} : { ja: true });
  }
};
