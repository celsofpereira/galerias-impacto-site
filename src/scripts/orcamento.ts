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

/**
 * Liga os botões [data-orcamento='{"id","nome","href"}'] dentro de `raiz`.
 * Ao clicar, junta o item e marca todos os botões do mesmo item como "No seu orçamento ✓".
 */
export function ligarBotoesOrcamento(raiz: ParentNode = document) {
  const jaNoOrcamento = new Set(lerOrcamento().map((i) => i.id));
  const marcar = (b: HTMLButtonElement) => {
    b.textContent = 'No seu orçamento ✓';
    b.disabled = true;
  };
  raiz.querySelectorAll<HTMLButtonElement>('[data-orcamento]').forEach((b) => {
    const item: ItemOrcamento = JSON.parse(b.dataset.orcamento!);
    if (jaNoOrcamento.has(item.id)) marcar(b);
    b.addEventListener('click', () => {
      adicionarAoOrcamento(item);
      raiz.querySelectorAll<HTMLButtonElement>('[data-orcamento]').forEach((outro) => {
        if (JSON.parse(outro.dataset.orcamento!).id === item.id) marcar(outro);
      });
    });
  });
}
