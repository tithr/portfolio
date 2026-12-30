// nevy.pages.dev: o endereço curto. Só repassa cada pedido ao worker "nevy", onde estão as páginas, a lista beta e o painel.
// Não muda a cada publicação do site; se este arquivo mudar, publicar de novo com: npx wrangler pages deploy cloudflare/pages --project-name nevy
export default { fetch: (request, env) => env.SITE.fetch(request) };
