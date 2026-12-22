/* inscrição na lista beta. ENDPOINT recebe um POST em JSON { email, consent, lang, site } e responde 200.
   Se ficar vazio, o formulário abre o app de e-mail com a mensagem pronta. */
(function () {
  var ENDPOINT = 'https://nevy.tithr.workers.dev/api/lista';
  var form = document.getElementById('lista');
  if (!form) return;
  var msg = form.querySelector('.lp-form-msg'), btn = form.querySelector('button');
  var say = function (k, pt) { return window.trI18n ? window.trI18n.say(k, pt) : pt; };
  var tell = function (text, bad) { msg.textContent = text; msg.classList.toggle('bad', !!bad); };
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { form.email.focus(); return tell(say('form.bad', 'confira o e-mail e tente de novo.'), true); }
    if (!form.consent.checked) { form.consent.focus(); return tell(say('form.need', 'marque a caixinha para entrar na lista.'), true); }
    if (!ENDPOINT) {
      tell(say('form.mail', 'seu app de e-mail vai abrir com a mensagem pronta. É só enviar para entrar na lista.'));
      location.href = 'mailto:tiagorosario345@gmail.com?subject=' + encodeURIComponent(say('form.subject', 'lista beta do nevy')) + '&body=' + encodeURIComponent(say('form.body', 'quero entrar na lista beta do nevy. Tenho 18 anos ou mais e aceito receber e-mails sobre a beta. Meu e-mail: ') + email);
      return;
    }
    btn.disabled = true; tell(say('form.sending', 'enviando…'));
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, consent: true, lang: document.documentElement.lang, site: form.site.value }) })
      .then(function (r) { if (!r.ok) throw 0; form.reset(); if (window.nevyMark) window.nevyMark('inscreveu'); tell(say('form.ok', 'pronto, você está na lista. A gente escreve quando a beta abrir.')); })
      .catch(function () { tell(say('form.fail', 'não deu para salvar agora. Tente de novo daqui a pouco.'), true); })
      .then(function () { btn.disabled = false; });
  });
})();
