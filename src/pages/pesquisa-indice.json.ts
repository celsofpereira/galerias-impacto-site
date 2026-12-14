// Índice das sugestões do cabeçalho (D-037). Só é pedido quando se clica na caixa de pesquisa.
import type { APIRoute } from 'astro';
import { getImage } from 'astro:assets';
import { resultadosCategorias, resultadosMedida, resultadosProdutos } from '../data/pesquisaIndice';

const fotos = import.meta.glob<{ default: ImageMetadata }>('../assets/produtos/*/*.jpg', { eager: true });

export const GET: APIRoute = async () => {
  const p = await Promise.all(
    resultadosProdutos.map(async ({ produto, href, sub, chave }) => {
      const foto = fotos[`../assets/produtos/${produto.categoria}/${produto.foto}.jpg`].default;
      const mini = await getImage({ src: foto, width: 96, height: 72, fit: 'cover', format: 'webp' });
      return { n: produto.nome, h: href, s: sub, f: mini.src, k: chave };
    }),
  );
  const c = [
    ...resultadosCategorias.map((r) => ({ n: r.rotulo, h: r.href, t: r.total, k: r.chave })),
    ...resultadosMedida.map((r) => ({ n: r.rotulo, h: r.href, k: r.chave })),
  ];
  return new Response(JSON.stringify({ c, p }), { headers: { 'Content-Type': 'application/json' } });
};
