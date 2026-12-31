/* medição anônima da landing do nevy: de onde a visita veio, tipo de aparelho e o que foi visto. Sem cookies e sem nada
   gravado no navegador: o número da visita é sorteado a cada abertura. Quem recusa na página de
   privacidade, ou liga o "não rastrear" do navegador (GPC), fica de fora. */
(function () {
  if (navigator.globalPrivacyControl || navigator.webdriver || !navigator.sendBeacon) return;
  try { if (localStorage.getItem('tr-sem-medicao')) return; } catch (e) {}
  if (!/(^|\.)(tithr\.github\.io|tithr\.workers\.dev|nevy\.pages\.dev)$/.test(location.hostname)) return;
  var URL_ = /\.dev$/.test(location.hostname) ? '/api/visita' : 'https://nevy.pages.dev/api/visita';
  var id = ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, function (c) { return (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16); });
  var send = function (o) { if (window.nevyParar) return; o.id = id; navigator.sendBeacon(URL_, JSON.stringify(o)); };
  var q = new URLSearchParams(location.search), ref = '';
  try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  if (ref === location.hostname) ref = 'interno';

  var secs = 0, scroll = 0, seen = [], acts = [], last = '';
  var add = function (list, v) { if (v && list.indexOf(v) < 0) list.push(v); };
  window.nevyMark = function (name) { add(acts, name); };

  addEventListener('load', function () {
    setTimeout(function () {
      var nav = performance.getEntriesByType('navigation')[0];
      send({ t: 'inicio', page: location.pathname, site: location.hostname, ref: ref, src: q.get('utm_source') || '', med: q.get('utm_medium') || '', camp: q.get('utm_campaign') || '', lang: document.documentElement.lang, w: innerWidth, touch: navigator.maxTouchPoints > 1, load: nav ? Math.round(nav.loadEventEnd) : 0 });
    }, 0);
  });

  setInterval(function () { if (!document.hidden) secs++; }, 1000);
  addEventListener('scroll', function () {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (h > 0) scroll = Math.max(scroll, Math.min(100, Math.round(scrollY / h * 100)));
  }, { passive: true });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { add(seen, e.target.id); io.unobserve(e.target); } }); }, { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { io.observe(s); });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a, button'); if (!a) return;
    var h = a.getAttribute('href') || '';
    add(acts, a.dataset.lang ? 'idioma-' + a.dataset.lang : 'share' in a.dataset ? 'story' : a.hasAttribute('data-share-toggle') ? 'compartilhar' : h === '#avisar' ? 'botao-lista' : h === '#como' ? 'como-funciona' : /nevy-case/.test(h) ? 'case' : /privacidade$/.test(h) ? 'privacidade' : /termos$/.test(h) ? 'termos' : /wa\.me/.test(h) ? 'whatsapp' : /^mailto/.test(h) ? 'contato' : /github\.com/.test(h) ? 'github' : '');
  }, true);
  document.addEventListener('focusin', function (e) { if (e.target.matches('.lp-form [name=email]')) add(acts, 'form-comecou'); });

  // manda o resumo quando a pessoa sai ou troca de app
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) return;
    var o = { t: 'fim', secs: secs, scroll: scroll, seen: seen, acts: acts }, s = JSON.stringify(o);
    if (s !== last) { last = s; send(o); }
  });
})();
