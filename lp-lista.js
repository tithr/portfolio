/* inscrição na lista beta. ENDPOINT recebe um POST em JSON { email, consent, lang, site } e responde 200.
   Se ficar vazio, o formulário abre o app de e-mail com a mensagem pronta. */
(function () {
  var ENDPOINT = 'https://nevy.pages.dev/api/lista';
  var form = document.getElementById('lista');
  if (!form) return;
  var msg = form.querySelector('.lp-form-msg'), btn = form.querySelector('button');
  var say = function (k, pt) { return window.trI18n ? window.trI18n.say(k, pt) : pt; };
  var tell = function (text, bad) { msg.textContent = text; msg.classList.toggle('bad', !!bad); };
  // Turnstile (proteção contra robôs): começa quando o formulário aparece na tela, para já estar pronto na hora de enviar
  var SITEKEY = '0x4AAAAAAG7hK2uveb90cvnc', LIMIT = 25000, widget = null, token = '', waiting = null, loading = null, sending = false, asking = false;
  var box = document.createElement('div'); box.className = 'lp-robo'; msg.parentNode.insertBefore(box, msg);
  function done(t) { token = t; if (t) asking = false; if (waiting) { var w = waiting; waiting = null; w(t); } }
  function touch() { asking = true; if (sending) tell(say('form.touch', 'toque na caixinha acima para confirmar que você é uma pessoa.')); }
  function load() {
    return loading || (loading = new Promise(function (ok, no) {
      var s = document.createElement('script'), fail = function () { clearTimeout(late); loading = null; s.remove(); no(new Error('robo')); }, late = setTimeout(fail, 12000);
      window.nevyRobo = function () {
        clearTimeout(late);
        if (widget === null) widget = window.turnstile.render(box, { sitekey: SITEKEY, action: 'lista', theme: 'dark', size: 'flexible', appearance: 'interaction-only', language: document.documentElement.lang === 'en' ? 'en' : 'pt-br',
          callback: done, 'expired-callback': function () { token = ''; }, 'before-interactive-callback': touch,
          // o Turnstile tenta de novo sozinho; só desiste na hora quando o erro é de configuração (110...)
          'error-callback': function (code) { token = ''; if (/^110/.test(code)) done(''); return true; } });
        ok();
      };
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=nevyRobo'; s.async = true; s.onerror = fail;
      document.head.appendChild(s);
    }));
  }
  function getToken() {
    return load().then(function () {
      if (token) return token;
      if (asking) touch();
      return new Promise(function (ok) { // se a caixinha apareceu, a pessoa tem mais tempo para tocar nela
        waiting = ok;
        (function wait(ms) { setTimeout(function () { if (waiting !== ok) return; if (asking && ms === LIMIT) return wait(60000); waiting = null; ok(''); }, ms); })(LIMIT);
      });
    }).then(function (t) { if (!t) throw new Error('robo'); return t; });
  }
  var early = function () { load().catch(function () {}); };
  form.addEventListener('focusin', early);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); early(); } }, { rootMargin: '200px 0px' });
    io.observe(form);
  }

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
    if (sending) return;
    sending = true; btn.disabled = true; tell(say('form.sending', 'enviando…'));
    var slow = setTimeout(function () { if (sending && !asking) tell(say('form.slow', 'confirmando que você é uma pessoa. Pode levar alguns segundos…')); }, 4000);
    getToken().then(function (t) {
      tell(say('form.sending', 'enviando…')); clearTimeout(slow);
      var stop = new AbortController(), late = setTimeout(function () { stop.abort(); }, 15000);
      return fetch(ENDPOINT, { method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, consent: true, lang: document.documentElement.lang, site: form.site.value, token: t }) })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); }).finally(function () { clearTimeout(late); });
    })
      .then(function (d) {
        if (d.ja) { if (window.nevyMark) window.nevyMark('ja-inscrito'); return tell(say('form.dup', 'esse e-mail já está na lista, já salvamos. Não é necessária uma nova inscrição. Quando a versão beta for disponibilizada, avisaremos.')); }
        form.reset(); if (window.nevyMark) window.nevyMark('inscreveu'); tell(say('form.ok', 'pronto, você está na lista. A gente escreve quando a beta abrir.')); })
      .catch(function (e) {
        var robo = e && e.message === 'robo'; if (window.nevyMark) window.nevyMark(robo ? 'erro-robo' : 'erro-envio');
        tell(robo ? say('form.robo', 'a verificação contra robôs não respondeu, e o e-mail não foi salvo. Tente de novo ou abra o site em outro navegador.') : say('form.fail', 'não deu para salvar agora. Tente de novo daqui a pouco.'), true); })
      .then(function () { clearTimeout(slow); sending = asking = false; btn.disabled = false; token = ''; if (widget !== null) window.turnstile.reset(widget); });
  });
})();
