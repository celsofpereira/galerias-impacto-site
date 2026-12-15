/*
 * Fotos dos produtos e dos projetos (D-045). Procura primeiro nas fotos vindas do Sanity
 * (src/assets/sanity/, criadas no build por scripts/sincronizar-sanity.mjs, fora do git) e depois
 * nas fotos locais (src/assets/produtos/<categoria>/ e src/assets/projetos/).
 */
type Ficheiros = Record<string, { default: ImageMetadata }>;

const sanity: Ficheiros = import.meta.glob('../assets/sanity/*.jpg', { eager: true });
const produtos: Ficheiros = import.meta.glob('../assets/produtos/*/*.jpg', { eager: true });
const projetos: Ficheiros = import.meta.glob('../assets/projetos/*.jpg', { eager: true });

const procurar = (caminhos: [Ficheiros, string][]) => {
  for (const [ficheiros, caminho] of caminhos) if (ficheiros[caminho]) return ficheiros[caminho].default;
  throw new Error(`Foto em falta: ${caminhos.map(([, c]) => c).join(' ou ')}`);
};

/** Foto de um produto ou da página de categoria (`_heroi`, `_ajuda`), pelo nome do ficheiro sem extensão. */
export const fotoProduto = (categoria: string, nome: string) =>
  procurar([
    [sanity, `../assets/sanity/${nome}.jpg`],
    [produtos, `../assets/produtos/${categoria}/${nome}.jpg`],
  ]);

/** Foto de um projeto realizado, pelo nome do ficheiro sem extensão. */
export const fotoProjeto = (nome: string) =>
  procurar([
    [sanity, `../assets/sanity/${nome}.jpg`],
    [projetos, `../assets/projetos/${nome}.jpg`],
  ]);
