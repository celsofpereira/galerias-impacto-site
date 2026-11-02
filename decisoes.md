# Decisões — Site Galerias Impacto

Registo das decisões do projeto. As mais recentes ficam no topo e cada decisão tem um número fixo.
Para mudar uma decisão, acrescenta-se uma nova que a substitui ("Substitui D-00X"); as antigas não se apagam.

---

### D-009 · 2026-10-26 · Mockup da homepage v2 a partir da análise das referências
**Decisão:** a v2 acrescenta barra de topo, pesquisa visível, "Marcar visita" no cabeçalho, serviços no menu, chips de mais procurados, separadores Roupeiros/Cozinhas com amostras de acabamentos, a secção "Cada projeto começa por uma conversa", metadados nos projetos e formulário de orçamento no fecho.
**Porquê:** são os padrões que se repetem nas referências do moodboard (BoConcept, ELBRA, MDF Italia). Ver [design/moodboard/analise-referencias.md](design/moodboard/analise-referencias.md).
**Nota:** Vitra, Crate & Barrel e Land-book bloqueiam pedidos automáticos e ficaram por analisar (ver P-16).

### D-008 · 2026-10-26 · Mockup da homepage v1 como artefacto Design
**Decisão:** mockup feita no Claude Design (canvas): https://claude.ai/artifact/Ag6FWKCzogn1t5mgwbeda5, com quadros desktop, mobile (390px) e menu de coleções aberto. Há uma cópia do código em [design/mockups/homepage-v1/](design/mockups/homepage-v1/).
**Conteúdo usado:** fotografias do site atual ([design/assets/site-atual/](design/assets/site-atual/)) e um testemunho real (Carla Sousa, roupeiro). O resto ficou como marcador (ver P-08 a P-11).

### D-007 · 2026-10-26 · Site desenvolvido à medida
**Decisão:** código próprio, sem Wix nem construtores de sites. A fase atual é só a mockup da homepage para apresentar ao cliente. Catálogo, categoria e produto ficam para depois da aprovação.
**Porquê:** o nível de design e de movimento pedido pelo moodboard não é viável em Wix, e o código próprio dá controlo sobre a performance e o SEO.
**Falta:** escolher a framework, o CMS e o alojamento (ver P-01).

### D-006 · 2026-10-26 · O moodboard prevalece sobre o manual em movimento e direção visual
**Decisão:** em movimento, layout e direção visual segue-se o moodboard. Cores, contraste, tipografia, logótipo, ícones, fotografia e dados da loja continuam a seguir o manual.
**Aplicado em** [design/tokens.css](design/tokens.css) e [spec.md](spec.md) §6: entrada gradual no scroll (500 ms), `--espaco-10`, `display-xl`, secções full-bleed, cabeçalho transparente na homepage, categorias a 3 colunas, 10 componentes novos e um registo de tom mais premium. Prompt para o Claude Design em [design/prompts/](design/prompts/).

### D-005 · 2026-10-26 · Spec v0.1 e tokens
**Decisão:** spec escrita a partir do manual de marca, do moodboard e do site atual. Tokens extraídos para [design/tokens.css](design/tokens.css), que passa a ser a única fonte de cores, tipografia, espaços, raios e sombras.

### D-004 · 2026-10-26 · Paleta e tipografia do site atual
**Decisão:** mantêm-se a paleta (laranja, índigo e noite) e a Poppins do site atual, formalizadas no manual de marca v1.0 da LT Marketing Digital.
**Porquê:** continuidade de marca. A loja já é reconhecida por estas cores.

### D-003 · 2026-10-26 · PDFs com versão em texto
**Decisão:** o manual de marca e o moodboard ficam em `design/brand/` e `design/moodboard/`, cada um com uma versão `.txt` extraída para consulta rápida.

### D-002 · 2026-10-26 · Conceito "Impacto Living"
**Decisão:** a direção criativa é "Premium comercial · impacto visual e resultados comerciais · animação equilibrada", com o conceito de trabalho "Impacto Living — Design para viver melhor". O nome da marca não muda.

### D-001 · 2026-10-26 · Arranque do projeto
**Decisão:** criados `CLAUDE.md`, `spec.md`, `memory.md` e a pasta `design/`.

---

## Modelo

```
### D-0XX · AAAA-MM-DD · Título curto
**Decisão:** o que ficou decidido.
**Porquê:** o motivo ou as alternativas postas de lado.
**Falta / Nota:** (opcional) consequências ou o que fica por fazer.
```
