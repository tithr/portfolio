(() => {
  // o português é o texto do html; o inglês fica em i18n-en.js e só é baixado quando precisa
  const base = document.currentScript.src.replace(/i18n\.js.*$/, '');
  let EN = null, loading = null;
  const load = () => loading || (loading = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = base + 'i18n-en.js?v=10';
    s.onload = () => { EN = window.trEN; ok(); }; s.onerror = () => { loading = null; no(new Error('i18n')); };
    document.head.appendChild(s);
  }));

  const KEY = 'tr-lang';
  const store = {
    get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  };

  const textEls = [...document.querySelectorAll('[data-i18n]')];
  textEls.forEach((el) => { el._pt = el.tagName === 'TITLE' ? el.textContent : el.innerHTML; });
  const attrEls = [...document.querySelectorAll('[data-i18n-attr]')].map((el) => ({
    el,
    pairs: el.dataset.i18nAttr.split(';').map((p) => p.split(':').map((s) => s.trim())).filter((p) => p.length === 2)
  }));
  attrEls.forEach(({ el, pairs }) => { el._ptAttr = Object.fromEntries(pairs.map(([a]) => [a, el.getAttribute(a)])); });

  const missing = new Set();
  const t = (key, fallback, lang) => {
    if (lang === 'pt' || !EN) return fallback;
    if (!(key in EN)) { missing.add(key); return fallback; }
    return EN[key];
  };

  const apply = (lang) => {
    textEls.forEach((el) => {
      const v = t(el.dataset.i18n, el._pt, lang);
      if (el.tagName === 'TITLE') el.textContent = v; else el.innerHTML = v;
    });
    attrEls.forEach(({ el, pairs }) => pairs.forEach(([attr, key]) => el.setAttribute(attr, t(key, el._ptAttr[attr], lang))));
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-br';
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    if (missing.size) console.warn('[i18n] missing english for:', [...missing].join(', '));
  };

  const go = (lang) => (lang === 'en' && !EN ? load().then(() => apply('en'), () => {}) : apply(lang));
  const initial = store.get() || ((navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en');
  apply('pt'); go(initial);
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => { store.set(b.dataset.lang); go(b.dataset.lang); }));
  window.trI18n = { apply: go, missing, say: (key, pt) => t(key, pt, document.documentElement.lang === 'en' ? 'en' : 'pt') };
})();
