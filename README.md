<p align="center">
  <a href="https://tithr.github.io/portfolio/"><img src="img/og/home.jpg" alt="portfólio de Tiago Rosario" width="100%"></a>
</p>

# portfólio

portfólio de Tiago Rosario, estudante de Ciência da Computação que desenha e programa. este repositório guarda dois sites, feitos em HTML, CSS e JavaScript, sem framework.

| site | endereço | onde roda |
|---|---|---|
| portfólio | [tithr.github.io/portfolio](https://tithr.github.io/portfolio/) | GitHub Pages |
| nevy, o app | [nevy.pages.dev](https://nevy.pages.dev) | Cloudflare |

## nevy

<a href="https://nevy.pages.dev"><img src="img/og/nevy-foto-2027.jpg" alt="nevy: tire a foto, o nevy conta. Lista beta a partir de 12/02" width="100%"></a>

app que junta comida, treino e corrida. está em testes no iPhone e no iPad, com a versão para Android em desenvolvimento. a beta abre em 12 de fevereiro de 2027.

- [entrar na lista beta](https://nevy.pages.dev/#avisar)
- [ler o case de design e código](https://nevy.pages.dev/case)

## outros projetos

- [primeiro commit](https://tithr.github.io/portfolio/primeiro-commit): cinco passos para publicar a primeira ideia no GitHub.

## arquivos

**páginas**

- `index.html`: o portfólio.
- `primeiro-commit.html`: o guia.
- `nevy.html` e `nevy-case.html`: a landing e o case do app. no GitHub Pages, as duas mandam para o site novo.
- `nevy-privacidade.html` e `nevy-termos.html`: política de privacidade e termos de uso.
- `404.html`: usa caminhos absolutos (`/portfolio/...`), porque o GitHub Pages a serve em qualquer endereço.

**estilo e scripts**

- `styles.css`: um arquivo só, organizado por seção.
- `site.js`: rolagem suave (Lenis, em `lenis.min.js`), pausa das animações fora da tela, compartilhar no story e contagem de visitas.
- `i18n.js`: a troca de idioma. os textos em inglês ficam em `i18n-en.js`, que só é baixado por quem lê em inglês.
- `lp-mesh.js`: o gradiente em movimento do topo do nevy.
- `lp-ano-novo.js`: fogos, luzes e confete, de 26 de dezembro a 6 de janeiro.
- `lp-story.js`: desenha na hora a imagem do "compartilhar no story", a partir do que está na página.
- `img/nevy/relogio.mp4`: gravação do nevy no Apple Watch (simulador), com cortes.
- `lp-frase.js`: alterna o título do topo entre duas frases, uma por carregamento.
- `lp-demo.js`, `lp-demo.css` e `lp-demo-alimentos.js`: a demonstração do nevy dentro do iPhone. só são baixados quando alguém toca em experimentar. os alimentos vêm do app, com `tools/demo-alimentos.py`.
- `lp-lista.js`: a inscrição na lista beta.
- `lp-dados.js`: a medição de visitas, anônima e sem cookies. dá para [recusar](https://nevy.pages.dev/privacidade#site).

**imagens e fonte**

- `img/og/`: imagens de 1200 × 630 que aparecem ao compartilhar os links.
- `fonts/manrope.woff2`: fonte hospedada aqui, sem Google Fonts (licença em `fonts/OFL.txt`).

**servidor do nevy**

- `cloudflare/publico/`: o painel do dono. o vidro das barras usa a [liquidGL](https://github.com/naughtyduk/liquidGL) (licença MIT), copiada em `liquidgl.js`.
- `cloudflare/pages/`: o endereço curto, nevy.pages.dev. só repassa os pedidos ao Worker; o antigo nevy.tithr.workers.dev continua valendo.
- `cloudflare/`: o Worker, com a lista beta, a medição e o painel de métricas, e o esquema do banco D1.
- `tools/build-nevy.js`: monta o site do nevy em `dist-nevy/`, a partir das páginas da raiz.
- `tools/imagens.py`: gera as versões menores dos prints. rode ao trocar um print.
- `tools/legal-do-app.py`: copia a política e os termos do código do app para o site.

## rodando

```bash
python3 -m http.server          # portfólio, em http://localhost:8000
node tools/build-nevy.js        # monta o site do nevy em dist-nevy/
node tools/check-i18n.js        # aponta texto sem tradução
```

## publicação

- **portfólio:** cada push na `main` atualiza o GitHub Pages.
- **nevy:** cada push na `main` também publica na Cloudflare, que roda `npx wrangler deploy` na pasta `cloudflare/`. a montagem com `build-nevy.js` acontece junto.

## regras

- texto em minúsculas, com maiúscula depois de ponto e em nomes.
- no portfólio, sem cantos arredondados, a não ser nos aparelhos. na landing do nevy, os botões são arredondados e de cor sólida.
- os links entre páginas não levam o `.html`.

## tradução (pt/en)

- o português é o texto escrito no html; o inglês fica em `i18n-en.js`.
- todo texto visível leva `data-i18n="chave"`; atributos usam `data-i18n-attr="alt:chave"`. Texto que não se traduz (código, nomes) leva `data-i18n-skip`.
- o idioma escolhido vale para todas as páginas (fica salvo no navegador).
- página nova: inclua `i18n.js`, `lenis.min.js`, `site.js` e o seletor `.lang-switch`.

## cache

no GitHub Pages: ao mudar um `.css` ou `.js`, aumente o número do `?v=` nas páginas (o de `i18n-en.js` fica em `i18n.js`, e o de `lp-story.js`, em `site.js`).

na Cloudflare, o `build-nevy.js` troca o `?v=` pela impressão do conteúdo, e o navegador guarda os arquivos por um ano.
