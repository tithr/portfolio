(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const base = document.currentScript.src.replace(/site\.js.*$/, '');
  const add = (file) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = base + file; s.onload = ok; s.onerror = () => no(new Error(file)); document.head.appendChild(s); });

  // rolagem suave só com mouse ou trackpad: no celular o toque já é suave, então nem baixa o Lenis
  if (!reduce && window.matchMedia('(pointer: fine)').matches) add('lenis.min.js').then(() => {
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false, wheelMultiplier: 0.9, touchMultiplier: 1 });
    let id = 0, busy = 0;
    const raf = (time) => {
      lenis.raf(time);
      if (lenis.isScrolling) busy = time;
      id = time - busy < 400 ? requestAnimationFrame(raf) : 0; // parado, não gasta nada
    };
    const wake = () => { if (id) return; busy = performance.now(); lenis.time = 0; id = requestAnimationFrame(raf); };
    ['wheel', 'click', 'keydown', 'scroll'].forEach((e) => addEventListener(e, wake, { passive: true, capture: true }));
    window.trScroll = lenis;
    // links para seções: a conta do Lenis erra quando a página já foi rolada (por causa do zoom do body)
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href*="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.origin !== location.origin || a.pathname !== location.pathname) return;
      const to = a.hash.length > 1 && document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!to) return;
      e.preventDefault();
      if (location.hash !== a.hash) history.pushState(null, '', a.hash);
      lenis.scrollTo(to.getBoundingClientRect().top + scrollY - 88);
      to.setAttribute('tabindex', to.getAttribute('tabindex') || '-1'); to.focus({ preventScroll: true });
    });
  }, () => {});

  // animações infinitas param quando saem da tela, para poupar bateria
  const animated = document.querySelectorAll('.hero, .project-art, .scroll-screen');
  if ('IntersectionObserver' in window && animated.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('is-paused', !e.isIntersecting));
    }, { rootMargin: '80px' });
    animated.forEach((el) => io.observe(el));
  }

  // o desenho da imagem do story só é baixado quando alguém abre o compartilhar
  let story = null;
  const getStory = () => story || (story = add('lp-story.js?v=7').catch((e) => { story = null; throw e; }));

  // relógio: o vídeo só é baixado quando a seção aparece, toca enquanto está na tela e pausa no toque
  document.querySelectorAll('[data-watch]').forEach((btn) => {
    const v = btn.querySelector('video'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let loading = null, seen = false, stop = calm;
    const go = async () => {
      if (!seen || stop) return v.pause();
      if (!v.src) { // inteiro, em vez de pedaços: assim toca no Safari sem depender do servidor
        try { await (loading = loading || fetch(v.dataset.src).then((r) => r.blob()).then((f) => { v.src = URL.createObjectURL(f); })); } catch (e) { loading = null; return; }
        if (!seen || stop) return;
      }
      v.play().then(() => btn.classList.add('on'), () => {}); // no modo pouca energia o iPhone não deixa: fica a imagem
    };
    btn.addEventListener('click', () => { stop = !v.paused; go(); });
    new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; go(); }, { threshold: .25 }).observe(btn);
  });

  // aparelhos: abas com setas do teclado. Quem está num Android começa pela aba do Android
  document.querySelectorAll('.lp-abas').forEach((bar) => {
    const tabs = [...bar.querySelectorAll('[role=tab]')];
    const open = (tab, focus) => {
      tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; });
      if (focus) tab.focus();
    };
    bar.addEventListener('click', (e) => { const t = e.target.closest('[role=tab]'); if (t) { open(t); if (window.nevyMark) window.nevyMark(t.id); } });
    bar.addEventListener('keydown', (e) => { const i = tabs.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && i >= 0) { e.preventDefault(); open(tabs[(i + d + tabs.length) % tabs.length], true); } });
    if (/Android/.test(navigator.userAgent)) open(document.getElementById('aba-android'));
  });

  // demonstração do nevy: só é baixada no toque
  document.querySelectorAll('[data-demo]').forEach((go) => {
    const sec = go.closest('section'), label = go.querySelector('span');
    const show = (key, pt) => { label.textContent = window.trI18n ? window.trI18n.say(key, pt) : pt; };
    const css = () => new Promise((ok, no) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'lp-demo.css?v=2'; l.onload = ok; l.onerror = no; document.head.appendChild(l); });
    go.addEventListener('click', async () => {
      if (go.getAttribute('aria-busy') === 'true') return;
      go.setAttribute('aria-busy', 'true'); show('lp.demo.load', 'carregando…');
      try {
        await Promise.all([css(), add('lp-demo-alimentos.js?v=1'), add('lp-demo.js?v=2')]);
        const screen = go.parentElement;
        window.nevyDemo.open(screen, () => { sec.querySelector('.lp-demo-end').hidden = false; });
        sec.classList.add('ready'); sec.querySelector('.lp-demo-try').hidden = false; go.remove();
        screen.querySelector('.dm').setAttribute('tabindex', '-1'); screen.querySelector('.dm').focus({ preventScroll: true });
      } catch (e) { go.removeAttribute('aria-busy'); show('lp.demo.fail', 'não carregou. toque para tentar de novo'); }
    });
    sec.querySelector('.lp-demo-end a').addEventListener('click', () => window.nevyMark && window.nevyMark('demo-lista'));
    sec.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => window.nevyDemo && window.nevyDemo.type(b.textContent.trim())));
  });

  // botão compartilhar: abre a lista de onde começa o story (início da página ou uma seção)
  document.querySelectorAll('[data-share-toggle]').forEach((tg) => {
    const box = document.getElementById(tg.getAttribute('aria-controls'));
    tg.addEventListener('click', () => {
      const open = tg.getAttribute('aria-expanded') !== 'true';
      tg.setAttribute('aria-expanded', String(open));
      if (box) box.hidden = !open;
      if (open) getStory().catch(() => {});
    });
  });

  // compartilhar no story: abre a folha de compartilhar com a imagem; sem suporte, baixa a imagem e copia o link
  const say = (key, pt) => (window.trI18n ? window.trI18n.say(key, pt) : pt);
  document.querySelectorAll('[data-share]').forEach((btn) => {
    const note = document.querySelector('.share-note');
    const tell = (text) => { if (note) note.textContent = text; };
    btn.addEventListener('click', async () => {
      if (btn.getAttribute('aria-busy') === 'true') return;
      btn.setAttribute('aria-busy', 'true');
      tell('');
      const id = btn.dataset.share;
      const url = (document.querySelector('link[rel="canonical"]')?.href || location.href.split('#')[0]) + (id ? '#' + id : '');
      const name = document.querySelector('.mark')?.textContent.startsWith('nevy') ? 'nevy' : 'tiago-rosario';
      try {
        await getStory();
        const blob = await window.nevyStory(id);
        const file = new File([blob], name + '.jpg', { type: 'image/jpeg' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: name === 'nevy' ? 'nevy' : 'Tiago Rosario', text: url });
          tell(say('share.shared', 'compartilhado.'));
        } else {
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = name + '.jpg';
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(link.href), 4000);
          let copied = false;
          try { await navigator.clipboard.writeText(url); copied = true; } catch (e) {}
          tell(copied ? say('share.saved', 'imagem salva e link copiado. Agora é só colocar no seu story.') : say('share.saved2', 'imagem salva. Link: ') + url);
        }
      } catch (e) {
        if (!e || e.name !== 'AbortError') tell(say('share.fail', 'não deu para compartilhar agora. Link: ') + url);
      } finally {
        btn.removeAttribute('aria-busy');
      }
    });
  });

  // recusar a medição de visitas: a escolha fica só neste navegador e vale para as duas contagens
  document.querySelectorAll('[data-medicao]').forEach((b) => {
    const off = () => { try { return !!localStorage.getItem('tr-sem-medicao'); } catch (e) { return false; } };
    const paint = () => { b.textContent = off() ? say('site.on', 'voltar a permitir a medição') : say('site.off', 'não medir minhas visitas'); };
    b.addEventListener('click', () => { try { if (off()) localStorage.removeItem('tr-sem-medicao'); else localStorage.setItem('tr-sem-medicao', '1'); } catch (e) {} window.nevyParar = off(); paint(); });
    document.querySelectorAll('[data-lang]').forEach((l) => l.addEventListener('click', () => setTimeout(paint, 0)));
    paint();
  });

  // uma contagem anônima por visita, sem cookies, em qualquer página em que a pessoa chegar
  try {
    if (!sessionStorage.getItem('tr-visit-notified') && !navigator.globalPrivacyControl && !localStorage.getItem('tr-sem-medicao')) {
      const visit = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
      const query = new URLSearchParams({ visit, page: window.location.pathname });
      const beacon = new Image();
      beacon.referrerPolicy = 'no-referrer';
      beacon.src = 'https://script.google.com/macros/s/AKfycbwokpXQvgoQzDX06L0auE05fzxzs-ZorUD5hHip3xYmhQpHnRuV5XnY9UAJyeDhx0HIhw/exec?' + query.toString();
      sessionStorage.setItem('tr-visit-notified', '1');
    }
  } catch (e) {}
})();
