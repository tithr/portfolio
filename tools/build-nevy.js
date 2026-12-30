// monta em dist-nevy/ o site do nevy para a Cloudflare, a partir das páginas deste repositório.
// Uso: node tools/build-nevy.js [endereço]
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'dist-nevy');
const SITE = process.argv[2] || 'https://nevy.pages.dev', OLD = 'https://tithr.github.io/portfolio';
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8'), write = (f, s) => fs.writeFileSync(path.join(out, f), s);
const page = (s) => s
  .replace(/ *<script data-github>[\s\S]*?<\/script>\n/, '') // no GitHub, o nevy e o case mandam para o site novo
  .replaceAll(`${OLD}/nevy-case`, `${SITE}/case`).replaceAll(`${OLD}/nevy-privacidade`, `${SITE}/privacidade`).replaceAll(`${OLD}/nevy-termos`, `${SITE}/termos`)
  .replaceAll(`${OLD}/nevy"`, `${SITE}/"`).replaceAll(`${OLD}/nevy#`, `${SITE}/#`).replaceAll(`${OLD}/img/`, `${SITE}/img/`)
  .replaceAll('href="nevy-privacidade#site"', 'href="/privacidade#site"').replaceAll('href="nevy-privacidade"', 'href="/privacidade"').replaceAll('href="nevy-termos"', 'href="/termos"')
  .replaceAll('href="nevy-case"', 'href="/case"').replaceAll('href="nevy"', 'href="/"')
  .replaceAll('<link rel="icon" type="image/svg+xml" href="favicon.svg" />', '<link rel="icon" type="image/png" href="/icon.png" />\n    <link rel="apple-touch-icon" href="/icon.png" />')
  .replace(/(href|src|data-pt|data-en)="(styles|fonts|img|i18n|lenis|lp-|site)/g, '$1="/$2');
write('index.html', page(read('nevy.html')));
// o case usa a barra e o rodapé do nevy, sem links para o portfólio no GitHub
const top = /<header class="nav wrap">[\s\S]*?<\/header>/, foot = /<footer class="wrap">[\s\S]*?<\/footer>/;
write('case.html', page(read('nevy-case.html')
  .replace(top, () => read('nevy.html').match(top)[0].replaceAll('href="#', 'href="/#'))
  .replace(foot, () => read('nevy.html').match(foot)[0])
  .replace(/<a class="case-more"[\s\S]*?<\/a>/, '')
  .replace(/<a href="\.\/#contato" data-i18n="case\.follow\.cta">[\s\S]*?<\/a>/, '<a href="/#avisar" data-i18n="lp.cta">entrar na lista beta</a>')
  .replace('content="Tiago Rosario" />', 'content="nevy" />')
  .replace(/( *)<script src="lenis/, '$1<script src="lp-dados.js?v=4" defer></script>\n$1<script src="lenis')));
write('privacidade.html', page(read('nevy-privacidade.html')));
write('termos.html', page(read('nevy-termos.html')));
write('404.html', page(read('nevy-termos.html'))
  .replace(/<article class="legal wrap">[\s\S]*<\/article>/, '<article class="legal wrap"><h1 data-i18n="e404.h">página não encontrada</h1><p><a href="/" data-i18n="e404.a">voltar para o início</a></p></article>')
  .replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex" />')
  .replace(/<title[^>]*>[^<]*/, '<title data-i18n="e404.t">nevy · página não encontrada'));
for (const f of ['i18n.js', 'i18n-en.js', 'lenis.min.js', 'lp-dados.js', 'lp-mesh.js', 'lp-ano-novo.js', 'lp-story.js', 'lp-frase.js', 'lp-demo.js', 'lp-demo.css', 'lp-demo-alimentos.js', 'styles.css']) write(f, read(f));
write('lp-lista.js', read('lp-lista.js').replace(/var ENDPOINT = '[^']*'/, "var ENDPOINT = '/api/lista'"));
write('site.js', read('site.js').replace('page: window.location.pathname', "page: 'nevy' + window.location.pathname"));
fs.cpSync(path.join(root, 'fonts'), path.join(out, 'fonts'), { recursive: true });
for (const d of ['img/nevy', 'img/og']) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true, filter: (s) => !/\.(jpg|webp)$/.test(s) || (/nevy/.test(s.slice(root.length)) && !/nevy-case/.test(s)) });
for (const f of fs.readdirSync(path.join(root, 'cloudflare/publico'))) write(f, read('cloudflare/publico/' + f)); // painel do dono (/metricspanel)
fs.copyFileSync(path.join(root, 'cloudflare/icon.png'), path.join(out, 'icon.png'));
// cache: o endereço de cada arquivo leva a impressão do conteúdo (?h=...), então o navegador pode guardá-lo por um ano.
// mudou o arquivo, muda o endereço
const hash = (f) => require('crypto').createHash('sha256').update(fs.readFileSync(path.join(out, f))).digest('hex').slice(0, 10);
const stamp = (f, re) => write(f, fs.readFileSync(path.join(out, f), 'utf8').replace(re, (all, a, file, z) => (fs.existsSync(path.join(out, file)) ? a + file + '?h=' + hash(file) + z : all)));
const code = fs.readdirSync(out).filter((f) => /\.(js|css)$/.test(f));
for (const f of ['styles.css', 'lp-demo.css']) stamp(f, /(url\(["']?\/?)(fonts\/[\w.-]+)(?:\?[^"')]*)?(["']?\))/g);
stamp('lp-demo.js', /(')(img\/nevy\/[\w.-]+\.webp)(')/g);
stamp('i18n-en.js', /(')(img\/nevy\/[\w.-]+\.webp)(')/g); // antes do i18n.js, que leva a impressão deste
for (const f of ['i18n.js', 'site.js']) stamp(f, /(')((?:i18n-en|lenis\.min|lp-story|lp-demo|lp-demo-alimentos)\.(?:js|css))(?:\?v=\d+)?(')/g);
for (const f of fs.readdirSync(out).filter((n) => n.endsWith('.html'))) {
  stamp(f, /((?:src|href|data-pt|data-en)="\/)((?:fonts\/|img\/nevy\/)?[\w.-]+\.(?:js|css|woff2|webp|png|mp4))(?:\?v=\d+)?(")/g);
  stamp(f, /((?:srcset|imagesrcset)="|, )\/?(img\/nevy\/[\w.-]+\.webp)( \d+w)/g);
}
const forever = ['/fonts/*', '/img/nevy/*', '/icon.png', ...code.map((f) => '/' + f)].map((p) => `${p}\n  Cache-Control: public, max-age=31536000, immutable\n`).join('');
// cabeçalhos de segurança: só o próprio site roda código aqui, e ninguém embute a página em outra
write('_headers', `/*
  Content-Security-Policy: default-src 'none'; script-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://script.google.com https://script.googleusercontent.com; font-src 'self'; media-src 'self' blob:; connect-src 'self'; frame-src https://challenges.cloudflare.com; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; upgrade-insecure-requests
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
${forever}`);
write('_redirects', '/painel /metricspanel 301\n/nevy-case /case 301\n'); // endereço antigo do painel
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /metricspanel\nSitemap: ${SITE}/sitemap.xml\n`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'case', 'privacidade', 'termos'].map((p) => `<url><loc>${SITE}/${p}</loc></url>`).join('')}</urlset>\n`);
