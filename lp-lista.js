/* inscrição na lista beta, em todos os formulários .lp-form da página. ENDPOINT recebe um POST em JSON { email, consent, lang, site } e responde 200.
   Se ficar vazio, o formulário abre o app de e-mail com a mensagem pronta. */
(function () {
  var ENDPOINT = 'https://nevy.pages.dev/api/lista';
  var SITEKEY = '0x4AAAAAAG7hK2uveb90cvnc', LIMIT = 25000, script = null;
  // a mesma regra do servidor (cloudflare/worker.js): o que passa aqui não é recusado lá
  var EMAIL = /^[a-z0-9_][a-z0-9._%+'-]{0,63}@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i;
  var say = function (k, pt) { return window.trI18n ? window.trI18n.say(k, pt) : pt; };
  var mark = function (n) { if (window.nevyMark) window.nevyMark(n); };
  // teclados e preenchimento automático deixam espaço, vírgula ou ponto sobrando nas pontas
  var tidy = function (s) { return s.replace(/[\s\u200b-\u200f\u2060\ufeff]+/g, '').replace(/^[<("'“‘]+|[>)"'”’.,;:]+$/g, ''); };

  function load() { // Turnstile (proteção contra robôs): um arquivo só para todos os formulários
    return script || (script = new Promise(function (ok, no) {
      var s = document.createElement('script'), fail = function () { clearTimeout(late); script = null; s.remove(); no(new Error('robo')); }, late = setTimeout(fail, 12000);
      window.nevyRobo = function () { clearTimeout(late); ok(); };
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=nevyRobo'; s.async = true; s.onerror = fail;
      document.head.appendChild(s);
    }));
  }

  document.querySelectorAll('form.lp-form').forEach(function (form) {
    var msg = form.querySelector('.lp-form-msg'), btn = form.querySelector('button');
    var widget = null, token = '', waiting = null, sending = false, asking = false;
    var tell = function (text, bad) { msg.textContent = text; msg.classList.toggle('bad', !!bad); };
    var box = document.createElement('div'); box.className = 'lp-robo'; msg.parentNode.insertBefore(box, msg);
    function done(t) { token = t; if (t) asking = false; if (waiting) { var w = waiting; waiting = null; w(t); } }
    function touch() { asking = true; if (sending) tell(say('form.touch', 'toque na caixinha acima para confirmar que você é uma pessoa.')); }
    function ready() {
      return load().then(function () {
        if (widget !== null) return;
        widget = window.turnstile.render(box, { sitekey: SITEKEY, action: 'lista', theme: 'dark', size: 'flexible', appearance: 'interaction-only', language: document.documentElement.lang === 'en' ? 'en' : 'pt-br',
          callback: done, 'expired-callback': function () { token = ''; }, 'before-interactive-callback': touch,
          // o Turnstile tenta de novo sozinho; só desiste na hora quando o erro é de configuração (110...)
          'error-callback': function (code) { token = ''; if (/^110/.test(code)) done(''); return true; } });
      });
    }
    function getToken() {
      return ready().then(function () {
        if (token) return token;
        if (asking) touch();
        return new Promise(function (ok) { // se a caixinha apareceu, a pessoa tem mais tempo para tocar nela
          waiting = ok;
          (function wait(ms) { setTimeout(function () { if (waiting !== ok) return; if (asking && ms === LIMIT) return wait(60000); waiting = null; ok(''); }, ms); })(LIMIT);
        });
      }).then(function (t) { if (!t) throw new Error('robo'); return t; });
    }
    function renew() { token = ''; if (widget !== null) window.turnstile.reset(widget); }
    var early = function () { ready().catch(function () {}); };
    form.addEventListener('focusin', early);
    // o do fim da página se prepara quando aparece; o da abertura espera o toque, para não pesar em quem só passa
    if (!form.hasAttribute('data-espera') && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); early(); } }, { rootMargin: '200px 0px' });
      io.observe(form);
    }

    function post(email, again) { // falha passageira (rede, verificação vencida, servidor) ganha uma segunda tentativa, com verificação nova
      return getToken().then(function (t) {
        tell(say('form.sending', 'enviando…'));
        var stop = new AbortController(), late = setTimeout(function () { stop.abort(); }, 15000);
        return fetch(ENDPOINT, { method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, consent: true, lang: document.documentElement.lang, site: form.site.value, token: t }) })
          .catch(function () { throw { status: 0 }; }).then(function (r) { if (!r.ok) throw { status: r.status }; return r.json(); }).finally(function () { clearTimeout(late); });
      }).catch(function (e) {
        if (again || !e || !(e.status === 0 || e.status === 403 || e.status >= 500)) throw e;
        renew(); return new Promise(function (ok) { setTimeout(ok, 800); }).then(function () { return post(email, true); });
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = tidy(form.email.value); form.email.value = email;
      if (!EMAIL.test(email)) {
        form.email.focus(); mark('erro-email');
        return tell(/[^\x00-\x7f]/.test(email) ? say('form.accent', 'o e-mail não pode ter acento nem caracteres especiais. Confira e tente de novo.') : say('form.bad', 'confira o e-mail e tente de novo.'), true);
      }
      if (!form.consent.checked) { form.consent.focus(); return tell(say('form.need', 'marque a caixinha para entrar na lista.'), true); }
      if (!ENDPOINT) {
        tell(say('form.mail', 'seu app de e-mail vai abrir com a mensagem pronta. É só enviar para entrar na lista.'));
        location.href = 'mailto:tiagorosario345@gmail.com?subject=' + encodeURIComponent(say('form.subject', 'lista beta do nevy')) + '&body=' + encodeURIComponent(say('form.body', 'quero entrar na lista beta do nevy. Tenho 18 anos ou mais e aceito receber e-mails sobre a beta. Meu e-mail: ') + email);
        return;
      }
      if (sending) return;
      sending = true; btn.disabled = true; tell(say('form.sending', 'enviando…'));
      var slow = setTimeout(function () { if (sending && !asking) tell(say('form.slow', 'confirmando que você é uma pessoa. Pode levar alguns segundos…')); }, 4000);
      post(email).then(function (d) {
        if (d.ja) { mark('ja-inscrito'); return tell(say('form.dup', 'esse e-mail já está na lista, já salvamos. Não é necessária uma nova inscrição. Quando a versão beta for disponibilizada, avisaremos.')); }
        form.reset(); mark('inscreveu'); mark(form.hasAttribute('data-espera') ? 'lista-topo' : 'lista-fim'); tell(say('form.ok', 'pronto, você está na lista. A gente escreve quando a beta abrir.'));
      }).catch(function (e) {
        var robo = e && e.message === 'robo', code = e && e.status !== undefined ? e.status : 'x'; mark(robo ? 'erro-robo' : 'erro-envio-' + code);
        tell(robo ? say('form.robo', 'a verificação contra robôs não respondeu, e o e-mail não foi salvo. Tente de novo ou abra o site em outro navegador.')
          : code === 400 ? say('form.bad', 'confira o e-mail e tente de novo.')
          : code === 429 ? say('form.many', 'muitas tentativas seguidas. Espere um minuto e tente de novo.')
          : say('form.fail', 'não deu para salvar agora. Tente de novo daqui a pouco.'), true);
      }).then(function () { clearTimeout(slow); sending = asking = false; btn.disabled = false; renew(); });
    });
  });
})();
