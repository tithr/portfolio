/* o título do topo alterna entre duas frases, uma por carregamento da página. Roda logo depois do h1, antes de ele aparecer
   e antes da tradução, então não pisca. No navegador fica guardado só qual foi a última; sem isso, a frase é sorteada. */
(function () {
  var h = document.querySelector('.lp-hero h1'), n;
  try { n = localStorage.getItem('nevy-frase'); } catch (e) {}
  var second = n ? n === '1' : Math.random() < .5;
  try { localStorage.setItem('nevy-frase', second ? '2' : '1'); } catch (e) {}
  if (second) { h.dataset.i18n = 'lp.hero.h2'; h.innerHTML = 'comeu, fotografou, pronto<span>.</span>'; }
})();
