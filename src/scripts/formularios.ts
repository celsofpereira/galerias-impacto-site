// Envio dos formulários do site para /api/contacto (D-054): <form data-enviar="página de sucesso">.
// Sem JavaScript o envio falha no servidor (não leva bilhete) e não finge que correu bem.
//
// O bilhete assinado pede-se quando a pessoa começa a preencher (o servidor recusa
// envios feitos menos de 3 s depois de o pedir). Corre bem → página de sucesso;
// falha → mostra o aviso [data-erro-envio], com o telefone da loja.

const ENDERECO = '/api/contacto';

const ESPERA_MIN = 3500; // um pouco acima dos 3 s que o servidor exige

type Bilhete = { valor: string; recebido: number };

async function pedirBilhete(): Promise<Bilhete> {
  const r = await fetch(ENDERECO, { cache: 'no-store' });
  if (!r.ok) throw new Error(`bilhete: ${r.status}`);
  return { valor: ((await r.json()) as { bilhete: string }).bilhete, recebido: Date.now() };
}

/** Bilhete pronto a usar: se foi pedido há menos de 3,5 s, espera o resto. */
async function usar(b: Bilhete): Promise<string> {
  const falta = ESPERA_MIN - (Date.now() - b.recebido);
  if (falta > 0) await new Promise((r) => setTimeout(r, falta));
  return b.valor;
}

export function ligarFormularios() {
  // Cada componente com formulário chama isto; o atributo evita ligar o mesmo formulário duas vezes.
  document.querySelectorAll<HTMLFormElement>('form[data-enviar]:not([data-ligado])').forEach((form) => {
    form.dataset.ligado = '';
    const erro = form.querySelector<HTMLElement>('[data-erro-envio]');
    const botao = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    let bilhete: Promise<Bilhete> | null = null;
    const obterBilhete = () => (bilhete ??= pedirBilhete());

    form.addEventListener('focusin', () => void obterBilhete().catch(() => (bilhete = null)), { once: true });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (botao?.disabled) return;
      if (erro) erro.hidden = true;
      if (botao) botao.disabled = true;
      form.setAttribute('aria-busy', 'true');
      try {
        const corpo: Record<string, string> = {};
        new FormData(form).forEach((v, k) => {
          if (typeof v === 'string') corpo[k] = v;
        });
        corpo.bilhete = await usar(await obterBilhete());
        const r = await fetch(ENDERECO, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(corpo),
        });
        if (!r.ok) throw new Error(`envio: ${r.status}`);
        location.assign(form.dataset.enviar || '/orcamento/enviado');
      } catch {
        bilhete = null; // o próximo envio usa um bilhete novo, pedido já
        void obterBilhete().catch(() => (bilhete = null));
        if (erro) erro.hidden = false;
        if (botao) botao.disabled = false;
        form.removeAttribute('aria-busy');
      }
    });
  });
}
