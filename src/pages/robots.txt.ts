/** robots.txt: mientras PUBLIC_INDEXAR no valga "si", el sitio completo queda fuera de los buscadores. */
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const indexar = import.meta.env.PUBLIC_INDEXAR === 'si';
  const cuerpo = indexar
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site).href}\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(cuerpo, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
