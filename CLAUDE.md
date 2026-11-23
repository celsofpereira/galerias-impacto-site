# CLAUDE.md

Instruções para o Claude Code neste projeto.

## Projeto
Site para **Galerias Impacto** (projeto Compasso).

## Ficheiros de referência
- [brief.md](brief.md) — resumo do projeto numa página (cliente, objetivo, âmbito, fases).
- [spec.md](spec.md) — especificação do site (âmbito, páginas, requisitos).
- [navegacao.md](navegacao.md) — arquitetura de navegação: catálogo, menus, rodapé, URLs e 301.
- [decisoes.md](decisoes.md) — registo de decisões numeradas (D-0XX), mais recentes no topo.
- [pendentes.md](pendentes.md) — o que falta decidir/receber (P-XX), por prioridade e responsável.
- [memory.md](memory.md) — contexto e notas de trabalho (site atual, URLs antigos para 301).
- [design/](design/) — materiais de design (manual de marca, moodboard, mockups, assets).

## Regras de trabalho
- Ler `spec.md` antes de implementar qualquer funcionalidade; ver `pendentes.md` para saber o que ainda não está decidido.
- Seguir o manual de marca (`design/brand/manual-de-marca.txt` para consulta rápida) e usar sempre os tokens de `design/tokens.css` — nunca hex soltos.
- Nunca texto branco sobre laranja; um só botão laranja por ecrã; cantos retos por omissão.
- **Copy:** usar sempre os textos do site atual (galeriasimpacto.com). Texto novo só quando o Celso aprovou essa proposta. Todo o texto que não vem do site é assinalado como proposta.
- **Esboço primeiro:** antes de construir qualquer componente ou página, apresentar um esboço (estrutura e copy, com a origem de cada texto) e esperar aprovação. O esboço é um ficheiro HTML local em `design/esbocos/NN-nome.html`, o formato que gasta menos tokens.
- Textos em PT-PT (AO90), tom de voz do manual; dados da loja exatamente como na secção 7.3 da spec.
- Decisões novas → `decisoes.md` (nova entrada no topo; nunca apagar, substituir com nova entrada). Pendentes resolvidos → mover para "Resolvidos" em `pendentes.md` com a referência da decisão. Contexto e notas → `memory.md`.
- Comunicar em português (PT-PT).

## Stack
Decisão D-010 em `decisoes.md`.
- **Astro** (site estático) — páginas em `src/pages/`, layouts em `src/layouts/`, componentes em `src/components/`.
- **Sanity** como CMS — por ligar (P-24). Variáveis em `.env` (modelo em `.env.example`).
- **Vercel** (D-027, substitui a Netlify) — configuração em `vercel.json`: 301 dos URLs antigos (lista em `memory.md`) e `X-Robots-Tag: noindex` enquanto o site está em testes. Formulários: por definir (P-42); o código ainda tem os atributos da Netlify Forms.
- **Plausible** — carregado no `Base.astro` só se `PUBLIC_PLAUSIBLE_DOMAIN` estiver definido.
- **Estilos:** `src/styles/global.css` importa `design/tokens.css` (fonte única) e a Poppins via `@fontsource` (sem Google Fonts). CSS com âmbito nos componentes `.astro`; sem framework de CSS.
- **Dados partilhados:** menus e rodapé vêm de `src/data/navegacao.ts` (espelho de `navegacao.md`); morada, horário e telefones vêm de `src/data/loja.ts` (espelho da spec §7.3). Nunca escrever estes dados à mão nos componentes.
- JavaScript só onde é preciso (ilhas Astro); respeitar `prefers-reduced-motion`.

## Comandos
- `npm run dev` — servidor local (http://localhost:4321)
- `npm run build` — gera o site em `dist/`
- `npm run preview` — serve o build localmente
- `npm run check` — verificação de tipos e de ficheiros `.astro`
