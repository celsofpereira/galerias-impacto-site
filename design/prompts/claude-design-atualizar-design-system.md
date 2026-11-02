# Prompt — Atualizar o design system Galerias Impacto (v1.0 → v1.1)

> Copiar tudo a partir de "## Contexto" e colar no Claude Design, no projeto do design system **Galerias Impacto**.

---

## Contexto

O design system **Galerias Impacto v1.0** (manual de marca, tokens e 16 componentes React no namespace `GaleriasImpacto`) vai servir de base à reconstrução do site galeriasimpacto.com.

Foi aprovado um **moodboard digital** com a direção **"Premium comercial · impacto visual e resultados comerciais · animação equilibrada"** e o conceito de trabalho **"Impacto Living — Design para viver melhor"**. As referências são BoConcept (estrutura comercial), ELBRA (posicionamento premium), Vitra (inspiração visual), IKEA (navegação e catálogo) e Awwwards (execução estética).

**Regra de prioridade:** em movimento, layout e direção visual, **o moodboard prevalece sobre o manual v1.0**. Em tudo o resto, o manual mantém-se.

**Objetivo imediato:** criar uma **mockup da homepage** para apresentar ao cliente. O site será depois desenvolvido à medida (código próprio), por isso os componentes devem ser simples de passar para código e usar só tokens.

Atualiza o design system para a **versão 1.1** com as alterações abaixo, **limitadas ao que a homepage precisa**. Os componentes de catálogo ficam para a fase 2 (ver secção 6).

---

## 1. O que NÃO muda (não tocar)

- Paleta de cores completa (claro e escuro), valores e nomes de tokens.
- Regras de contraste: nunca texto branco sobre `laranja` (usar `sobre-laranja`); `laranja-vivo` só em texto ≥ 24px.
- Um só botão `primario` (laranja) por ecrã.
- Família Poppins e pesos 400/500/600/700; escala tipográfica existente.
- Cantos retos (`raio-0`) por omissão; restantes raios.
- Sombras `sombra-1` e `sombra-2`.
- Logótipo e regras de uso; ícones de linha 24px, traço 1,75.
- Regras de fotografia, informação da loja e ligações legais.
- Botão de WhatsApp fixo.

---

## 2. Tokens — adicionar e alterar

### 2.1 Movimento (substitui a regra "150–200ms, sem animações de entrada nem parallax")

| Token | Valor | Uso |
|---|---|---|
| `duracao-rapida` | 180ms | Hover de botões, cartões, links, menus. |
| `duracao-entrada` | 500ms | Entrada de imagens e blocos no scroll; transições entre secções. |
| `entrada-deslocamento` | 16px | Deslocamento vertical da entrada (sobe 16px enquanto aparece). |
| `easing` | ease-out | Mantém-se. |

- Com `prefers-reduced-motion: reduce`, os três tokens passam a `0`.
- Remover o token antigo de duração única, se existir.

### 2.2 Espaço

| Token | Valor | Uso |
|---|---|---|
| `espaco-10` | 128px | Padding vertical das secções principais da homepage em desktop. |

### 2.3 Tipografia

| Token | Valor | Uso |
|---|---|---|
| `display-xl` | 600 · `clamp(40px, 5vw + 1rem, 72px)` / 1.05 · -0.02em | Título do herói da **homepage** apenas. `display` (56px) continua nos heróis das outras páginas. |

---

## 3. Regras de layout — atualizar no manual

- **Full-bleed:** o herói e as secções de inspiração ocupam toda a largura do ecrã. O `contentor` (1200px) continua a aplicar-se a texto e grelhas.
- **Grelhas de produto:** páginas de categoria com **3 colunas** em desktop (imagens maiores); landing pages e destaques mantêm 4; tablet e mobile sempre 2. Gap `espaco-5`.
- **Espaço negativo:** secções principais da homepage com `espaco-10` em desktop; restantes mantêm `espaco-9` / `espaco-8`.

---

## 4. Movimento — nova secção do manual

Comportamentos permitidos:
1. **Entrada no scroll:** imagens e blocos aparecem com fade + subida de `entrada-deslocamento`, em `duracao-entrada`. Só uma vez por elemento. Em grelhas, escalonar 60–80ms entre itens, até um máximo de 4.
2. **Hover em imagens:** zoom de 3% (mantém-se), em `duracao-entrada`.
3. **Hover em botões e cartões:** como no v1.0, em `duracao-rapida`.
4. **Transições entre secções:** suaves, sem bloquear o scroll.

Proibido: parallax, scroll controlado ou "sequestrado", cursores personalizados e animações que atrasem o acesso ao catálogo ou ao conteúdo acima da dobra (o herói **não** anima a entrada, por causa do LCP).

Acessibilidade: respeitar sempre `prefers-reduced-motion`.

---

## 5. Componentes existentes — alterar

### SiteHeader
- Nova prop `variant`: `solido` (omissão, faixa `noite` como no v1.0) | `transparente`.
- `transparente`: sem fundo, logótipo **negativo**, itens em `sobre-noite`, assente num gradiente `veu` subtil no topo para garantir contraste. Usar só sobre o herói da homepage.
- Nova prop `scrolled` (ou comportamento interno): após 80px de scroll passa a `solido` com `sombra-1`, numa transição de `duracao-rapida`.
- Integrar `SearchBar` e `MegaMenu` (ver abaixo).

### PromoBanner
- Variante `heroi`: nova prop `fullBleed` (boolean) e nova prop `size`: `xl` usa `display-xl`, `lg` (omissão) usa `display`.
- Altura do herói da homepage: `min(88vh, 900px)` em desktop e 70vh em mobile.
- Segundo botão em `contorno-claro`.

### ProductCard
- Suportar grelha de 3 colunas (imagem maior, mantendo 4:3).
- Entrada no scroll conforme a secção 4.

### CategoryTile
- Entrada no scroll; o hover mantém-se (zoom de 3% e rótulo em `laranja`).

---

## 6. Componentes novos

Para cada um: guia de uso (Quando / Faça / Não faça), props documentadas no formato "Fornece:", estados (hover, foco, desativado), versão mobile e pré-visualização nos temas **Claro** e **Escuro**. Usar só tokens.

### 6.1 AmbientShowcase — "Inspiração para a casa"
Fotografia de ambiente completo (16:9 ou 21:9, full-bleed opcional) com **pontos clicáveis** sobre as peças.
- Fornece: `image`, `title`, opcional `description`, `hotspots` (`{x, y, product: {title, image, price?, href}}`), `cta`.
- Ponto: círculo de 32px em `superficie` com contorno `noite` e `raio-pilula`; ao clicar ou focar abre um mini-`ProductCard` num painel flutuante (`raio-2`, `sombra-2`).
- Em mobile, os pontos dão lugar a um carrossel de produtos por baixo da imagem.
- Acessível por teclado; cada ponto tem `aria-label` com o nome da peça.

### 6.2 ProcessSteps — "Soluções por medida"
Passos do serviço por medida: **Visita à loja → Medição em casa → Projeto e orçamento → Produção e montagem**.
- Fornece: `steps` (`{icon, title, text}`, 3–5), opcional `cta`, `tone` (`claro` | `noite`).
- Número do passo em `sobretitulo`, ícone em `indigo`, título em `titulo-4`.
- Desktop em linha horizontal com conector `linha`; mobile em lista vertical.

### 6.3 ProjectCard — Projetos realizados
- Fornece: `image` (4:3 ou 3:4), `title`, `location` (ex.: "Amora"), `category` (ex.: "Roupeiro por medida"), `href`.
- Etiqueta `medida` opcional; hover igual ao `CategoryTile`.
- Usar em grelha de 2–3 colunas ou em carrossel.

### 6.4 StoreVisit — "Visite as Galerias Impacto"
Bloco de convite à visita.
- Fornece: `images` (fotos da loja, 2–4), opcional `title`, `text`, `mapEmbed` ou `mapHref`, `showHours`, `showContacts`.
- Layout: fotos em mosaico de um lado; do outro, morada, horário, telefone principal e os botões "Como chegar" (`secundario`) e "Ligar agora" (`contorno`).
- Usa os dados oficiais da Informação da loja.

### 6.5 SearchBar
- Campo com ícone `pesquisa`, `raio-1`, contorno `linha-forte`, foco com anel `foco`.
- Fornece: `placeholder` (ex.: "Procurar sofás, roupeiros, colchões…"), opcional `suggestions` (categorias e produtos), `onSubmit`.
- No cabeçalho mobile abre em ecrã inteiro.

### 6.6 MegaMenu
- Fornece: `categories` (`{label, href, image?, children: [{label, href}]}`).
- Desktop: painel sob a faixa `noite`, com as subcategorias em colunas e uma imagem de ambiente da categoria em destaque. Abre com hover ou foco e fecha com Esc.
- Mobile: painel lateral (`raio-0`, `sombra-2`) com acordeão de categorias, telefone e WhatsApp no fundo.

### Fase 2 — não fazer agora
`FilterBar`, `Breadcrumbs` e `ProductGallery` (páginas de categoria e produto) ficam para depois da aprovação da homepage.

---

## 7. Tom de voz — acrescentar ao manual

- **Registo premium:** títulos curtos e aspiracionais ("Design para viver melhor", "Apaixone-se pela sua casa"); os benefícios concretos (30 km, desde 1990, orçamento grátis) passam para o texto de apoio e para a `ServiceStrip`.
- As promoções vivem em faixas de campanha e landing pages, não no herói da homepage.
- Mantêm-se: PT-PT (AO90), "você" implícito, botões a começar por verbo, sem emoji no site.

---

## 8. Mockup da homepage — estrutura e textos

Montar a homepage só com componentes do design system, por esta ordem. Os textos são propostas em PT-PT e podem ser afinados. Usar as fotografias do site atual que existem no design system (hero, estar, roupeiro, sofa). Onde faltar uma imagem, usar um bloco `fundo-alt` com a legenda "Fotografia a produzir", sem imagens de banco.

1. **`SiteHeader` transparente**
   - Logótipo negativo.
   - Categorias: Quartos · Universo do sono · Salas de estar · Salas de jantar · Sofás · Cozinhas · Roupeiros · Peças diversas · Portas e chão.
   - Pesquisa e telefone 212 588 975.
2. **`PromoBanner` heroi `xl` full-bleed** (fotografia `hero`)
   - Sobretítulo: "Desde 1990 · Corroios, Seixal"
   - Título: "Apaixone-se pela sua casa"
   - Texto: "Mobiliário, roupeiros e cozinhas por medida, pensados para viver melhor."
   - Botões: "Pedir orçamento" (`primario`) e "Ver coleções" (`contorno-claro`).
3. **`ServiceStrip`**: orçamentos gratuitos · assistência técnica · transporte próprio · entrega e montagem grátis até 30 km.
4. **Descobrir por divisão**
   - `SectionHeading`: "Descubra por divisão" / "Encontre o que procura para cada espaço".
   - `CategoryTile`: Salas · Quartos · Sofás · Cozinhas · Roupeiros · Colchões.
5. **Soluções por medida**
   - `SectionHeading`: "Feito à medida" / "Roupeiros e cozinhas feitos à medida do seu espaço".
   - `ProcessSteps` com 4 passos e o botão "Marcar visita" (`secundario`).
   - Por baixo, 3 `ProjectCard` (ex.: "Roupeiro de correr com espelho — Amora").
6. **Inspiração para a casa**
   - `AmbientShowcase` full-bleed com a fotografia `estar` e 3 pontos.
   - `SectionHeading`: "Inspiração para a casa" / "Ambientes completos, peça a peça".
7. **`Testimonial`**: "O que dizem os nossos clientes". Usar textos marcados como "[testemunho real a recolher]", porque não se inventam testemunhos.
8. **`StoreVisit`**
   - Título: "Visite-nos em Corroios – Seixal".
   - Morada, horário, "Como chegar" e "Ligar agora".
9. **Rodapé `noite`**
   - `ContactBlock` com os 4 telefones por departamento, as notas de custo de chamada, o email e o WhatsApp.
   - Ligações legais e Livro de Reclamações.
10. **`WhatsAppButton`** flutuante: "Fale connosco".

Regra: um único botão `primario` visível por ecrã. Fora do herói, as ações usam `secundario`, `contorno` ou `texto`.

---

## 9. Entregáveis

1. Tokens atualizados (`duracao-rapida`, `duracao-entrada`, `entrada-deslocamento`, `espaco-10`, `display-xl`).
2. Os 4 componentes existentes alterados e os 6 novos (secção 6, exceto a fase 2), com pré-visualização no tema claro.
3. **Mockup da homepage completa** (secção 8):
   - Desktop (1440px) e mobile (390px).
   - Tema claro.
   - O MegaMenu aberto num ecrã à parte.
   - Animações de entrada demonstradas no protótipo.
4. Nota de versão curta ("v1.1 — ajustes do moodboard digital") com a lista do que mudou. O manual completo v1.1 fica para depois da aprovação do cliente.

## 10. Critérios de aceitação

- Nenhum valor hexadecimal ou medida solta fora dos tokens.
- Todos os pares de cor respeitam os contrastes do v1.0 (AA).
- Foco visível em todos os elementos interativos; tudo navegável por teclado.
- Com `prefers-reduced-motion: reduce`, nenhuma animação.
- Um único botão `primario` por ecrã nas pré-visualizações.
- Textos de exemplo em PT-PT, com dados reais da loja e sem lorem ipsum.
