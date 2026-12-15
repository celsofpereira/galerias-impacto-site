/*
 * Fotos dos produtos e dos projetos (D-045). Procura primeiro nas fotos vindas do Sanity
 * (src/assets/sanity/, criadas no build por scripts/sincronizar-sanity.mjs, fora do git) e depois
 * nas fotos locais (src/assets/produtos/<categoria>/ e src/assets/projetos/).
 *
 * Recortes (esboço 29, D-048): as fotos de produto com fundo branco têm uma versão sem fundo em
 * src/assets/recortes/<impressão>.webp, feita por scripts/recortar-fotos.py. A <impressão> são os
 * 16 primeiros caracteres do SHA-1 da foto original: se a foto mudar (no Sanity ou aqui), o recorte
 * antigo deixa de servir e o cartão volta à foto original até se correr o script outra vez.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

type Ficheiros = Record<string, { default: ImageMetadata }>;

const sanity: Ficheiros = import.meta.glob('../assets/sanity/*.jpg', { eager: true });
const produtos: Ficheiros = import.meta.glob('../assets/produtos/*/*.jpg', { eager: true });
const projetos: Ficheiros = import.meta.glob('../assets/projetos/*.jpg', { eager: true });
const recortes: Ficheiros = import.meta.glob('../assets/recortes/*.webp', { eager: true });

const encontrar = (caminhos: [Ficheiros, string][]) => {
  for (const [ficheiros, caminho] of caminhos) if (ficheiros[caminho]) return caminho;
  throw new Error(`Foto em falta: ${caminhos.map(([, c]) => c).join(' ou ')}`);
};

const todas: Ficheiros = { ...sanity, ...produtos, ...projetos };

const caminhoProduto = (categoria: string, nome: string) =>
  encontrar([
    [sanity, `../assets/sanity/${nome}.jpg`],
    [produtos, `../assets/produtos/${categoria}/${nome}.jpg`],
  ]);

/** Foto de um produto ou da página de categoria (`_heroi`, `_ajuda`), pelo nome do ficheiro sem extensão. */
export const fotoProduto = (categoria: string, nome: string) => todas[caminhoProduto(categoria, nome)].default;

/** Foto de um projeto realizado, pelo nome do ficheiro sem extensão. */
export const fotoProjeto = (nome: string) =>
  todas[
    encontrar([
      [sanity, `../assets/sanity/${nome}.jpg`],
      [projetos, `../assets/projetos/${nome}.jpg`],
    ])
  ].default;

const impressoes = new Map<string, string>();
const impressao = (caminho: string) => {
  let h = impressoes.get(caminho);
  if (!h) {
    // O caminho é relativo a src/data/; o build corre na raiz do projeto.
    h = createHash('sha1').update(readFileSync(join(process.cwd(), 'src', 'data', caminho))).digest('hex').slice(0, 16);
    impressoes.set(caminho, h);
  }
  return h;
};

/** Foto para cartões e galeria: o recorte sem fundo, se existir para esta versão da foto; senão, a original. */
export const fotoCartao = (categoria: string, nome: string) => {
  const caminho = caminhoProduto(categoria, nome);
  return recortes[`../assets/recortes/${impressao(caminho)}.webp`]?.default ?? todas[caminho].default;
};

/** Se a foto é um recorte sem fundo (leva o fundo --indigo-suave por trás). */
export const eRecorte = (foto: ImageMetadata) => foto.format === 'webp';
