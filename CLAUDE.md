# CLAUDE.md

**Responde sempre em português de Portugal (AO90), incluindo os resumos finais e as mensagens entre ferramentas.**

Instruções para o Claude Code neste projeto.

## Projeto
Site para **Galerias Impacto** (projeto Compasso).

## Ficheiros de referência
- [brief.md](brief.md) — resumo do projeto numa página (cliente, objetivo, âmbito, fases).
- [spec.md](spec.md) — especificação do site (âmbito, páginas, requisitos).
- [navegacao.md](navegacao.md) — arquitetura de navegação: catálogo, menus, rodapé, URLs e 301.
- [decisoes.md](decisoes.md) — registo de decisões numeradas (D-0XX), mais recentes no topo.
- [pendentes.md](pendentes.md) — o que falta decidir/receber (P-XX), por prioridade e responsável.
- [lancamento.md](lancamento.md) — checklist do dia do lançamento (DNS, `noindex`, testes, motores de busca).
- [memory.md](memory.md) — contexto e notas de trabalho (site atual, URLs antigos para 301).
- [design/](design/) — materiais de design (manual de marca, moodboard, mockups, assets).
- [CODING_STANDARDS.md](CODING_STANDARDS.md) — normas de juízo para rever um diff.

## Regras de trabalho
- Ler `spec.md` antes de implementar qualquer funcionalidade; ver `pendentes.md` para saber o que ainda não está decidido.
- Seguir o manual de marca (`design/brand/manual-de-marca.txt` para consulta rápida) e usar sempre os tokens de `design/tokens.css` — nunca hex soltos.
- Nunca texto branco sobre laranja; um só botão laranja por ecrã; cantos retos por omissão (os botões têm cantos suaves de 6 px e os sobretítulos não levam traço nem maiúsculas, D-069).
- **Copy:** usar sempre os textos do site atual (galeriasimpacto.com), copiados em [design/site-atual/](design/site-atual/) (um `.md` por página). Texto novo só quando o Celso aprovou essa proposta. Todo o texto que não vem do site é assinalado como proposta.
- **Esboço primeiro:** antes de construir qualquer componente ou página, apresentar um esboço (estrutura e copy, com a origem de cada texto) e esperar aprovação. O esboço é um ficheiro HTML local em `design/esbocos/NN-nome.html`, o formato que gasta menos tokens, com `<link rel="stylesheet" href="esboco.css">` (fontes, tokens e peças comuns) e só os estilos próprios no ficheiro. Factos que o esboço afirma (há página de produto, secção da spec, contagens) confirmam-se em `src/data/` ou no documento antes de os escrever.
- Textos em PT-PT (AO90), tom de voz do manual; dados da loja exatamente como na secção 7.3 da spec.
- Decisões novas → `decisoes.md` (nova entrada no topo; nunca apagar, substituir com nova entrada). Pendentes resolvidos → mover para "Resolvidos" em `pendentes.md` com a referência da decisão. Contexto e notas → `memory.md`.

## Stack
Decisão D-010 em `decisoes.md`.
- **Astro** (site estático) — páginas em `src/pages/`, layouts em `src/layouts/`, componentes em `src/components/`.
- **Backoffice próprio** (D-057, substitui o Sanity): painel em `/admin` que grava no GitHub pelas funções da Vercel; a Vercel reconstrói o site. Produtos, projetos, testemunhos e artigos do blog (D-061) vivem em `src/conteudo/*.json` (o painel escreve lá; à mão, só com o mesmo formato). Variáveis em `.env` (modelo em `.env.example`).
- **Vercel** (D-027, substitui a Netlify) — configuração em `vercel.json`: 301 dos URLs antigos (lista em `memory.md`) e `X-Robots-Tag: noindex` enquanto o site está em testes. Formulários (D-054): `api/contacto.js` (função da Vercel; variáveis `WEBHOOK_CONTACTO`, `SEGREDO_CONTACTO`, `TOKEN_WEBHOOK_CONTACTO`) → fluxo n8n "[Site Galerias Impacto] Pedidos do site" → email da loja + LT Go Data; no browser, `src/scripts/formularios.ts` com `<form data-enviar>`.
- **Plausible** — carregado no `Base.astro` só se `PUBLIC_PLAUSIBLE_DOMAIN` estiver definido. **Meta Pixel** (D-067) só com `PUBLIC_META_PIXEL_ID` e só depois de "Aceitar" na barra de cookies (`BarraCookies.astro`).
- **Estilos:** `src/styles/global.css` importa `design/tokens.css` (fonte única) e a Poppins via `@fontsource` (sem Google Fonts). CSS com âmbito nos componentes `.astro`; sem framework de CSS.
- **Dados partilhados:** menus e rodapé vêm de `src/data/navegacao.ts` (espelho de `navegacao.md`); morada, horário e telefones vêm de `src/data/loja.ts` (espelho da spec §7.3). Nunca escrever estes dados à mão nos componentes.
- JavaScript só onde é preciso (ilhas Astro); respeitar `prefers-reduced-motion`.

## Comandos
`package.json` tem a lista. O que não se vê lá:
- `npm run build` corre primeiro o `check` (tipos + `scripts/regras.mjs`: cores e cantos fora dos tokens, dados da loja escritos à mão). A Vercel usa o mesmo comando, por isso um erro bloqueia a publicação. Exceção numa linha: `/* permitido: motivo */`.
- `npm run verificar -- inspiracao "pesquisa?q=relax"`: teste de transbordo a 390px e capturas (computador e telemóvel) de cada rota, em vez de chamar o Edge à mão (abaixo de ~500px corta). Precisa do build; arranca e para o preview sozinho. `--seccao=".pedido"` captura só um elemento; `--css="..."` testa uma variante sem mexer no código.
- `npm run criar-utilizador -- email` cria uma conta do painel (palavra-passe e entrada para `ADMIN_UTILIZADORES`; quem muda a própria palavra-passe no painel fica com ela em `painel/contas.enc`, cifrado, D-059; quem se esquece dela pede no ecrã de entrada uma ligação por email, D-065: `api/admin/recuperar.js` → fluxo n8n pela variável `WEBHOOK_RECUPERAR`); `-- --segredo` gera o `ADMIN_SEGREDO`. As funções do painel estão em `api/admin/` e leem as categorias do texto de `navegacao.ts` e `projetos.ts` (o `check` confirma que a leitura bate certo).
- `npm run recortar`: recorta com o rembg (Python) as fotos de produto de fundo branco novas para `src/assets/recortes/` e gera folhas de contacto em %TEMP% para rever; os que falham vão para `EXCLUIDAS` no script (D-053). Precisa de `pip install "rembg[cpu]" "numpy<2.3"`: o numpy 2.3+ é bloqueado pelo Controlo Inteligente de Aplicações do Windows, que fica ligado.
