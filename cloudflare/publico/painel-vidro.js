// refração do vidro das duas barras, com a liquidGL (liquidgl.js, licença MIT, copiada para cá: nada vem de fora).
// Se o aparelho não tiver WebGL, ou pedir menos transparência, as barras ficam com o fosco do CSS.
import '/liquidgl.js?v=3.0.0';
const calm = matchMedia('(prefers-reduced-transparency: reduce)').matches, bars = document.querySelectorAll('.vidro');
let on = false, timer = 0, again = false;
const shot = async () => { const r = window.__liquidGLRenderer__; if (!r || again) return; again = true; try { await r.captureSnapshot(); r.render(); } catch (e) {} again = false; };
// o vidro mostra uma foto da página; quando os dados ou a tela mudam, a foto é refeita, já com as animações terminadas
addEventListener('painel-mudou', () => {
  if (calm) return;
  if (!on) {
    on = true;
    document.fonts.ready.then(() => setTimeout(() => {
      const W = window.Worker; window.Worker = undefined; // sem isso ela abre um worker a partir de um blob, que a política de segurança do site barra
      try { window.liquidGL({ target: '.vidro', snapshot: 'body', engine: 'webgl2', content: '.dentro', resolution: Math.min(2, devicePixelRatio || 1), zIndex: 40, refraction: 0.004, bevelDepth: 0.13, bevelWidth: 0.34, frost: 5, aberration: 0, shadow: false, specular: true, reveal: 'fade', tint: 'rgba(128,136,150,0.46)', on: { init: () => bars.forEach((b) => b.classList.add('ligado')) } }); } catch (e) { bars.forEach((b) => b.classList.remove('ligado')); }
      window.Worker = W;
    }, 950));
    return;
  }
  clearTimeout(timer); timer = setTimeout(shot, 950);
});
