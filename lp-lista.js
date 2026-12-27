/* inscrição na lista beta. ENDPOINT recebe um POST em JSON { email, consent, lang, site } e responde 200.
   Se ficar vazio, o formulário abre o app de e-mail com a mensagem pronta. */
(function () {
  var ENDPOINT = 'https://nevy.tithr.workers.dev/api/lista';
  var form = document.getElementById('lista');
  if (!form) return;
  var msg = form.querySelector('.lp-form-msg'), btn = form.querySelector('button');
  var say = function (k, pt) { return window.trI18n ? window.trI18n.say(k, pt) : pt; };
  var tell = function (text, bad) { msg.textContent = text; msg.classList.toggle('bad', !!bad); };
  // Turnstile (proteção contra robôs): só carrega quando a pessoa toca no formulário
  var SITEKEY = '0x4AAAAAAG7hK2uveb90cvnc', widget = null, token = '', waiting = null, loading = null;
  var box = document.createElement('div'); box.className = 'lp-robo'; msg.parentNode.insertBefore(box, msg);
  function load() {
    return loading || (loading = new Promise(function (ok, no) {
      window.nevyRobo = function () {
        widget = window.turnstile.render(box, { sitekey: SITEKEY, action: 'lista', theme: 'dark', size: 'flexible', appearance: 'interaction-only', language: document.documentElement.lang === 'en' ? 'en' : 'pt-br',
          callback: function (t) { token = t; if (waiting) { waiting(t); waiting = null; } }, 'expired-callback': function () { token = ''; }, 'error-callback': function () { token = ''; if (waiting) { waiting(''); waiting = null; } return true; } });
        ok();
      };
      var s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=nevyRobo'; s.async = true;
      s.onerror = function () { loading = null; s.remove(); no(new Error('robo')); };
      document.head.appendChild(s);
    }));
  }
  function getToken() {
    return load().then(function () { return token || new Promise(function (ok) { waiting = ok; setTimeout(function () { if (waiting === ok) { waiting = null; ok(''); } }, 60000); }); })
      .then(function (t) { if (!t) throw new Error('robo'); return t; });
  }
  form.addEventListener('focusin', function () { load().catch(function () {}); });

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
    getToken().then(function (t) { return fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, consent: true, lang: document.documentElement.lang, site: form.site.value, token: t }) }); })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        if (d.ja) { if (window.nevyMark) window.nevyMark('ja-inscrito'); return tell(say('form.dup', 'esse e-mail já está na lista, já salvamos. Não é necessária uma nova inscrição. Quando a versão beta for disponibilizada, avisaremos.')); }
        form.reset(); if (window.nevyMark) window.nevyMark('inscreveu'); tell(say('form.ok', 'pronto, você está na lista. A gente escreve quando a beta abrir.')); })
      .catch(function () { tell(say('form.fail', 'não deu para salvar agora. Tente de novo daqui a pouco.'), true); })
      .then(function () { btn.disabled = false; token = ''; if (widget !== null) window.turnstile.reset(widget); });
  });
})();
