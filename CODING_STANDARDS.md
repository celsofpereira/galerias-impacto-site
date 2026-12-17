# Normas para revisão

Lido na revisão de um diff. O que é mecânico já está em `scripts/regras.mjs` (corre com `npm run check`); aqui ficam só as decisões de juízo.

- **Reutilizar antes de copiar.** Um bloco que já existe noutra página usa o componente, não uma cópia da marcação e do CSS: `HeroiCurto`, `FechoContacto`, `CartaoProduto`, `VisiteNos`, `PaginaLegal`, `BarraOrcamento`, `Testemunhos`. Uma segunda cópia é o sinal para extrair um componente novo.
- **Um só botão laranja por ecrã** (`botao--primario`), e nenhum texto claro sobre laranja: contar os primários que podem estar visíveis ao mesmo tempo, incluindo a barra fixa do telemóvel.
- **Copy com origem.** Texto novo visível ao público vem do site atual ([design/site-atual/](design/site-atual/)) ou de uma proposta aprovada registada em `decisoes.md`. Texto sem origem é um achado.
- **Dados vindos dos ficheiros de dados.** Menus de `src/data/navegacao.ts`, loja de `src/data/loja.ts`, produtos de `src/data/produtos.ts`; nada de URLs de produto ou de categoria escritos à mão quando há função (`urlProduto`, `urlSubcategoria`).
