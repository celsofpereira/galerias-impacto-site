// robots.txt (esboço 39, D-067): todos os motores e IAs podem entrar; o painel, as funções e a pesquisa interna não.
// Enquanto o site está em testes, o X-Robots-Tag: noindex do vercel.json continua a mandar (P-43).
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) =>
  new Response(
    ['User-agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /api/', 'Disallow: /pesquisa', '', `Sitemap: ${new URL('/sitemap-index.xml', site)}`, ''].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
