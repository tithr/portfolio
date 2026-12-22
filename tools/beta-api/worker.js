// lista beta do nevy: guarda e-mail, idioma, texto aceito e data. Nada de IP.
const ORIGINS = ['https://tithr.github.io'];
const CONSENT = 'v1: tenho 18 anos ou mais e aceito receber e-mails sobre a beta do nevy. Posso sair da lista quando quiser.';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = ORIGINS.includes(origin);
    const headers = { 'Content-Type': 'application/json', Vary: 'Origin', ...(allowed && { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' }) };
    const reply = (status, body) => new Response(JSON.stringify(body), { status, headers });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return reply(405, { ok: false });
    if (!allowed) return reply(403, { ok: false });
    // no máximo 10 envios por minuto por endereço; o IP serve só para contar, não é gravado
    if (env.LIMIT) { const { success } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'x' }); if (!success) return reply(429, { ok: false }); }
    const text = await request.text();
    if (text.length > 1000) return reply(413, { ok: false });
    let data;
    try { data = JSON.parse(text); } catch { return reply(400, { ok: false }); }
    if (!data || typeof data !== 'object') return reply(400, { ok: false });
    if (data.site) return reply(200, { ok: true }); // campo escondido: só robô preenche
    const email = String(data.email || '').trim().toLowerCase();
    if (email.length > 254 || !EMAIL.test(email) || data.consent !== true) return reply(400, { ok: false });
    try {
      // quem já está na lista recebe a mesma resposta, para não revelar quem se inscreveu
      await env.DB.prepare('INSERT INTO beta_list (email, lang, consent_text) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING')
        .bind(email, data.lang === 'en' ? 'en' : 'pt', CONSENT).run();
    } catch { return reply(500, { ok: false }); }
    return reply(200, { ok: true });
  }
};
