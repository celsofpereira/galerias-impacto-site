// Lista de orçamento (o "carrinho", D-011): guardada no browser, sem conta.

export interface ItemOrcamento {
  id: string;
  nome: string;
  href: string;
}

const CHAVE = 'gi-orcamento';
export const EVENTO = 'orcamento:atualizado';

export function lerOrcamento(): ItemOrcamento[] {
  try {
    const itens = JSON.parse(localStorage.getItem(CHAVE) ?? '[]');
    return Array.isArray(itens) ? itens : [];
  } catch {
    return [];
  }
}

/** Junta um item (sem duplicados) e avisa o resto da página. Devolve false se já lá estava. */
export function adicionarAoOrcamento(item: ItemOrcamento): boolean {
  const itens = lerOrcamento();
  if (itens.some((i) => i.id === item.id)) return false;
  itens.push(item);
  try {
    localStorage.setItem(CHAVE, JSON.stringify(itens));
  } catch {}
  document.dispatchEvent(new CustomEvent(EVENTO, { detail: itens.length }));
  return true;
}
