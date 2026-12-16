# Spec — Site Galerias Impacto

> Estado: **rascunho v0.1** (2026-10-26). Itens marcados com ❓ aguardam decisão — ver [pendentes.md](pendentes.md).
>
> **Fase atual:** mockup da homepage (secção 5.1) para apresentar ao cliente. O site será desenvolvido à medida; as restantes páginas seguem após aprovação.

## 1. Objetivo

Reconstruir o site [galeriasimpacto.com](https://www.galeriasimpacto.com/) como uma experiência **premium comercial**: impacto visual de uma marca de interiores, navegação fácil de um bom retalhista e um percurso claro para gerar **contactos, visitas à loja e pedidos de orçamento**.

Conceito de trabalho (não altera o nome da marca): **"Impacto Living — Design para viver melhor"**.

### Métricas de sucesso
- Pedidos de orçamento (formulário + WhatsApp + chamadas `tel:`).
- Pedidos de visita / cliques em "Como chegar".
- Tempo até encontrar uma categoria (≤ 2 cliques a partir de qualquer página).

## 2. A marca

- Loja de mobiliário em Corroios, Seixal, **desde 1990**.
- Oferta: quartos, salas, sofás, colchões e, sobretudo, **roupeiros e cozinhas por medida**.
- Posicionamento: loja de bairro que trata o cliente pelo nome — próxima, de confiança, melhor relação qualidade‑preço.
- O site atual (Wix) funciona como **catálogo + pedido de orçamento** — sem preços, carrinho nem checkout.

## 3. Público-alvo

- Famílias e casais da Margem Sul (Seixal, Corroios, Amora, Almada, Barreiro) a mobilar ou renovar casa.
- Quem procura soluções **por medida** (roupeiros, cozinhas) e precisa de aconselhamento e orçamento.
- Utilização maioritariamente **mobile**; decisão final quase sempre na loja.

## 4. Mapa do site

A navegação completa está em **[navegacao.md](navegacao.md)** (aprovada a 2026-11-02, D-011): catálogo em três níveis (categoria → subcategoria → produto), mega-menu, menu mobile por níveis, rodapé, mapa de URLs e redirecionamentos 301. A lista de orçamento faz o papel do carrinho (`/orcamento`).

**Preservar SEO:** redirecionamentos 301 de todos os URLs antigos (tabela em `navegacao.md` §7, aplicada em `vercel.json`).

## 5. Páginas

### 5.1 Homepage (sequência "Impacto Living")
1. **SiteHeader** — transparente sobre o herói (logótipo negativo, navegação discreta); após scroll passa a `noite` com `sombra-1`.
2. **Herói** (`PromoBanner` heroi) — fotografia de ambiente completo a toda a largura (full-bleed), título `display-xl` curto, 2 botões (primário "Pedir orçamento" + contorno-claro "Ver coleções").
3. **ServiceStrip** — orçamentos gratuitos · assistência técnica · transporte próprio · promoções.
4. **Descobrir por divisão** — grelha de `CategoryTile` 3:4: salas, quartos, sofás, cozinhas, roupeiros, colchões.
5. **Soluções por medida** — roupeiros e cozinhas: acabamentos, personalização, percurso simples para orçamento.
6. **Inspiração para a casa** — ambientes completos com produtos relacionados.
7. **Testemunhos** — reais, com autorização (carrossel de 3).
8. **Visite as Galerias Impacto** — fotos da loja, mapa, horário, `ContactBlock`, convite para visita.
9. **Rodapé** em `noite` — contactos, horário, links legais, Livro de Reclamações.

### 5.2 Categoria
- Herói curto com fotografia de ambiente + título.
- Chips de subcategoria (`indigo-suave`).
- `Breadcrumbs` no topo.
- Grelha de `ProductCard` — **3 colunas desktop** (imagens maiores) / 2 tablet e mobile, gap `espaco-5`.
- `FilterBar` (subcategoria, ❓ material/cor/preço) e ordenação; `SearchBar` global no cabeçalho.
- Bloco de ambiente/inspiração intercalado e CTA de orçamento no fim.

### 5.3 Produto
- Galeria (4:3) com zoom, nome (`titulo-4`/`titulo-2`), descrição, dimensões, materiais/acabamentos.
- Preço ❓ ou etiqueta "Por medida" + "Pedir orçamento".
- CTAs: Pedir orçamento · WhatsApp · Ligar.
- Produtos relacionados / do mesmo ambiente.

### 5.4 Landing por medida (roupeiros, cozinhas, portas e chão)
- Herói, como funciona (visita → medição → projeto → montagem), galeria de projetos, acabamentos, testemunhos, formulário curto.

### 5.4a Blog (D-060, D-061, esboço 33)
- `/blog`: herói curto ("Ideias para a sua casa"), cartões com foto de capa, data, título, resumo e "Ler artigo"; 12 por página.
- `/blog/[artigo]`: data, título, foto de capa, texto (subtítulos, negrito, listas, ligações e fotos), "Produtos deste artigo" (opcional, até 4), bloco "Quer ver estas ideias ao vivo?" com o botão laranja "Marcar visita" e "Outros artigos" (3 mais recentes).
- Escritos pela cliente no painel (`/admin`, ecrã "Artigos"), em `src/conteudo/artigos.json`; rascunhos não aparecem. Sem categorias no lançamento.
- Dois tipos (D-063, esboço 35): "Ideias" e "Casa de cliente" (ficha do projeto, até 3 fotos de Projetos, testemunho do cliente). Na lista, faixa "Casas dos nossos clientes" com até 3, quando houver.

### 5.5 Contactos / Pedir orçamento
- `ContactBlock` com os 4 números por departamento + WhatsApp + email.
- Mapa (GPS 38.641995, -9.158027, D-072), "junto à Pastelaria Santa Isabel e ao parque infantil".
- Formulário: nome, telefone, o que procura, medidas aproximadas (opcional), mensagem, consentimento RGPD.

## 6. Design

Todos os materiais vivem em [`design/`](design/):

```
design/
├── tokens.css        # Tokens do design system (cores claro/escuro, tipografia, espaço, raios, sombras)
├── brand/            # Manual de marca (PDF + texto extraído), logótipos
├── moodboard/        # Moodboard (PDF + texto extraído)
├── mockups/          # Wireframes e mockups das páginas
└── assets/           # Fotografias, ícones, ficheiros finais
```

### 6.0 Hierarquia de fontes
O **moodboard prevalece** sobre o manual de marca em movimento, layout e direção visual. O manual mantém-se para cores, contraste, tipografia (família e pesos), logótipo, ícones, fotografia e dados da loja. Ajustes aprovados em 2026-10-26 — ver 6.1 a 6.3.

### 6.1 Regras do design system (resumo — fonte: manual de marca v1.0 + ajustes do moodboard)
- **Cores:** `laranja` e `indigo` são a assinatura; `noite` é o fundo escuro. Proporção ~70% fundos claros / ~20% `noite` / ~10% `laranja`. **Um só botão laranja por ecrã.**
- **Nunca texto branco sobre laranja** — usar `sobre-laranja`. `laranja-vivo` só em texto ≥ 24px; texto pequeno em `laranja-texto`.
- **Tipografia:** só Poppins. Títulos 600, texto 400, preços 700. Sem maiúsculas forçadas (exceto `sobretitulo`).
- **Forma:** cantos retos (`raio-0`) por omissão; `raio-1` em campos; `raio-pilula` só no WhatsApp e avatares.
- **Sombras mínimas:** `sombra-1` (hover de cartões, cabeçalho fixo), `sombra-2` (flutuantes).
- **Layout:** contentor 1200px para texto e grelhas; **herói e secções de inspiração a toda a largura (full-bleed)**. Texto corrido ≤ 680px. Secções principais da homepage com `espaco-10` (128px) em desktop; restantes `espaco-9` (desktop) / `espaco-8` (mobile), alternando `fundo` / `fundo-alt`.
- **Grelhas:** páginas de categoria em 3 colunas; landing pages e destaques em 4; mobile sempre 2.
- **Tipografia:** novo `display-xl` (72px desktop → 40px mobile) só no herói da homepage; `display` (56px) nos restantes heróis.
- **Cabeçalho:** transparente sobre o herói na homepage (logótipo negativo), passa a `noite` + `sombra-1` após scroll; restantes páginas sempre em `noite`.
- **Temas:** Claro (principal) e Escuro.
- **Ícones:** linha 24px, traço 1,75, em `indigo`, sempre com rótulo. Sem emoji.
- **Fotografia:** ambientes reais, luminosos, o móvel ocupa ≥ 50% da imagem. Proporções: 4:3 produto, 3:4 categoria, 16:9/21:9 herói. Texto sobre foto só com `veu`.

### 6.2 Componentes
**Do manual:** Button · Badge · Field · Icon · Logo · SiteHeader (com variante transparente) · SectionHeading · CategoryTile · ProductCard · ServiceStrip · Testimonial · ContactBlock · PromoBanner · WhatsAppButton (fixo, canto inferior direito, em todas as páginas).

**Novos (moodboard):**
- `AmbientShowcase` — fotografia de ambiente com pontos clicáveis que abrem as peças (Vitra / West Elm).
- `ProcessSteps` — visita → medição → projeto → montagem (ELBRA).
- `ProjectCard` — portefólio de projetos realizados (ALEAL).
- `StoreVisit` — fotos da loja, mapa, horário, convite "Visite-nos".
- `SearchBar` · `FilterBar` · `Breadcrumbs` · `ProductGallery` — descoberta de catálogo (IKEA / Baymard).
- `MegaMenu` — painel de categorias com imagens; versão mobile em painel lateral.

### 6.3 Movimento
- `--duracao-rapida` (180 ms) para hover, botões e cartões; `--duracao-entrada` (500 ms) para entradas e transições de secção; `ease-out`.
- **Entrada gradual das imagens no scroll:** fade + subida de 16px, uma vez por elemento.
- Hover: botão primário laranja → `noite`; cartões ganham `sombra-1` e a imagem faz zoom de 3%.
- Transições suaves entre secções.
- Sem parallax, cursores personalizados, scroll controlado ou animações que atrasem o catálogo.
- `prefers-reduced-motion: reduce` desliga todas as animações.

### 6.4 Referências (moodboard)
BoConcept (estrutura comercial) · ELBRA (posicionamento premium) · Vitra (inspiração visual) · IKEA (navegação e catálogo) · West Elm · ALEAL · MDF Italia · Awwwards (execução estética) · Baymard (UX de pesquisa/filtros).

## 7. Conteúdos

### 7.1 Tom de voz
- Próximo, concreto, local, honesto. PT-PT (AO90), "você" implícito ("Visite-nos", "Peça o seu orçamento"). Nunca "tu".
- **Registo premium (moodboard):** títulos curtos e aspiracionais ("Design para viver melhor"); os benefícios concretos (30 km, desde 1990) vão para o texto de apoio. Promoções ficam em faixas de campanha, não na homepage.
- Maiúscula só no início da frase ("Roupeiros por medida").
- Botões começam por verbo: "Pedir orçamento", "Ver roupeiros", "Ligar agora", "Marcar visita".
- Números: "499 €", "30 km", "09h–13h", telefones em grupos de três.
- No máximo um ponto de exclamação por peça.

### 7.2 Frases da marca
- Assinatura: "Apaixone-se pela sua casa"
- Promessa: "A melhor qualidade‑preço, desde 1990"
- Por medida: "Roupeiros e cozinhas feitos à medida do seu espaço"
- Serviço: "Entrega e montagem grátis num raio de 30 km"
- Convite: "Visite-nos em Corroios – Seixal"

### 7.3 Informação da loja (usar exatamente)
> Copy do site atual com as revisões aprovadas a 2026-11-02 (D-012). No código: `src/data/loja.ts`.

- **Morada:** Rua Cidade Lourenço Marques, nº 9 · Quinta de São Nicolau · 2855-134 Corroios, Seixal · GPS: 38.641995, -9.158027 (marcador da ficha do Google, D-072) · Ficha do Google: https://maps.google.com/?cid=17077925761342185118
- **Referência:** junto à pastelaria Santa Isabel e parque infantil
- **Horário de funcionamento**
  - Segunda a sábado, das 09h às 13h e das 15h às 19h.
  - Domingos e feriados: encerrado.
  - Em julho e agosto, ao sábado, encerramos às 13h.
  - Para orçamentos de roupeiros e/ou cozinhas, pedimos que chegue sempre com o mínimo de 1h de antecedência em relação aos horários de fecho!
- **Telefones** (aviso obrigatório junto a cada número):
  - 212 588 975 — Assistente de direção *(Custo de chamada para rede fixa nacional)* ❓ rótulo a confirmar
  - 929 143 784 — Coordenação da loja e equipas de distribuição *(Custo de chamada para rede móvel nacional)*
  - 917 041 180 — Roupeiros por medida · Colchões e bases de descanso · Mobiliário em geral *(Custo de chamada para rede móvel nacional)*
  - 913 887 539 — Cozinhas, portas e chão *(Custo de chamada para rede móvel nacional)*
- **WhatsApp:** +351 912 470 416
- **Email:** galeriasimpacto1@gmail.com
- **Redes:** instagram.com/galeriasimpacto · Facebook ❓ (P-13)

### 7.4 Origem dos conteúdos
- Textos e catálogo do site atual migrados e revistos segundo o tom de voz (corrigir maiúsculas e textos-modelo como "Empower Growth").
- ❓ Fotografias em alta resolução e novas sessões fotográficas (ambientes, loja, equipa).

## 8. Requisitos técnicos

- **Responsivo, mobile-first.** Sem scroll horizontal; alvos de toque ≥ 44px.
- **Acessibilidade:** WCAG 2.2 AA; anel de foco 2px sólido (`foco`) nunca removido; cor nunca sozinha em estados.
- **Performance:** Core Web Vitals "bom" (LCP < 2,5 s, CLS < 0,1, INP < 200 ms); imagens AVIF/WebP com `srcset` e lazy-load.
- **SEO:** metadados por página, Schema.org (`FurnitureStore`, `LocalBusiness`, `Product`), sitemap, redirecionamentos 301, otimização local (Seixal/Corroios).
- **Legal:** Livro de Reclamações, Termos e Condições, Política de Privacidade, Política de Cookies; banner de cookies (RGPD).
- **Formulários:** validação acessível, anti-spam, envio para email da loja ❓.
- **Analítica:** ❓ (GA4 / Plausible) com eventos de conversão (orçamento, WhatsApp, `tel:`, "Como chegar").
- **Stack / CMS / alojamento:** ❓

## 9. Fora de âmbito (v1)
- Venda online (carrinho, checkout, pagamentos) ❓
- Área de cliente / login (existe no site atual — confirmar se se remove) ❓
- Versão noutros idiomas.

## 10. Entregáveis
1. Wireframes (homepage, categoria, produto, landing por medida, contactos) → `design/mockups/`
2. Mockups de alta fidelidade (claro + escuro, desktop + mobile)
3. Biblioteca de componentes implementada com `design/tokens.css`
4. Site implementado, conteúdos migrados, redirecionamentos
5. Testes (acessibilidade, performance, cross-browser) e lançamento

## 11. Questões em aberto
Ver [pendentes.md](pendentes.md). Decisões tomadas em [decisoes.md](decisoes.md).
