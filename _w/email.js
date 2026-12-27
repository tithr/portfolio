// e-mail de confirmação da lista beta, em português e inglês. O endereço de envio precisa receber respostas.
const TEXT = {
  pt: {
    subject: 'você está na lista beta do nevy',
    title: 'você está na lista.',
    body: ['obrigado por querer testar o nevy antes de todo mundo.', 'a beta começa em 12/02. No dia, você recebe outro e-mail com o convite e o passo a passo para instalar no iPhone, no iPad ou no Android.', 'até lá, não precisa fazer nada.'],
    foot: 'você recebeu este e-mail porque este endereço entrou na lista beta do nevy. Não foi você, ou quer sair? Responda este e-mail com "sair" e a gente apaga o seu endereço.'
  },
  en: {
    subject: 'you are on the nevy beta list',
    title: 'you are on the list.',
    body: ['thank you for wanting to test nevy before everyone else.', 'the beta starts on February 12. On that day you will get another email with the invite and the steps to install it on your iPhone, iPad or Android phone.', 'until then, there is nothing you need to do.'],
    foot: 'you got this email because this address joined the nevy beta list. Was it not you, or do you want to leave? Reply with "leave" and we will delete your address.'
  }
};

export function confirmation(lang) {
  const t = TEXT[lang] || TEXT.pt;
  const font = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  const html = `<!doctype html><html lang="${lang === 'en' ? 'en' : 'pt-BR'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="dark"><title>${t.subject}</title></head>
<body style="margin:0;background:#07090e">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#07090e"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
<tr><td style="padding:44px 32px;border-radius:24px;background:#263384;background-image:linear-gradient(160deg,#1f2c86,#5a78cc 60%,#2f45a4);${font}">
<p style="margin:0 0 56px;color:#fff;font-size:22px;font-weight:700;letter-spacing:-1px">nevy.</p>
<h1 style="margin:0;color:#fff;font-size:40px;line-height:1.05;letter-spacing:-2px">${t.title}</h1></td></tr>
<tr><td style="padding:32px 32px 8px;${font}">${t.body.map((p) => `<p style="margin:0 0 18px;color:#e4e6ee;font-size:17px;line-height:1.55">${p}</p>`).join('')}</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #232834;${font}"><p style="margin:0;color:#9aa0b0;font-size:13px;line-height:1.55">${t.foot}</p></td></tr>
</table></td></tr></table></body></html>`;
  return { subject: t.subject, html, text: [t.title, ...t.body, t.foot].join('\n\n') };
}
