# Pendentes — Site Galerias Impacto

O que falta decidir, receber ou fazer. Quando um ponto fica resolvido, regista-se a decisão em [decisoes.md](decisoes.md) e o ponto passa para "Resolvidos", com a referência da decisão.

**Responsável:** Cliente = Galerias Impacto · LT = LT Marketing Digital
**Prioridade:** 🔴 bloqueia a construção · 🟠 necessário antes do lançamento · ⚪ pode esperar

> Atualizado: 2026-12-17.

## 🔴 Bloqueiam o início da construção

| # | Pendente | Responsável | Notas |
|---|---|---|---|
| P-37 | **Backoffice próprio** para o cliente gerir o site (D-057, esboço 32; substitui o Sanity da D-045) | LT | Feito: `/admin`, `api/admin/*`, conteúdo em `src/conteudo/`. Contas da loja (galeriasimpacto1@gmail.com) e da LT criadas; entrada e "Publicar" testados no site em testes. Painel redesenhado (D-064), recuperar a palavra-passe por email (D-065, `WEBHOOK_RECUPERAR` definida na Vercel e testada, 2026-12-16) e mais textos editáveis (D-066). Sem guia para a loja (decisão do Celso, 2026-12-16). **Falta:** entregar à loja a palavra-passe, **só no fim, como último passo antes do lançamento** (decisão do Celso, 2026-12-16). |

## 🟠 Necessários antes do lançamento

### Conteúdos (cliente)
| # | Pendente | Notas |
|---|---|---|
| P-53 | **Blog: primeiro artigo** (D-060, D-061) | Cliente | Blog construído (esboço 33): `/blog`, `/blog/[artigo]` e ecrã "Artigos" no painel. Há um **"Artigo de exemplo"** (pedido do Celso a 2026-12-16, para ver o blog no site em testes; foto de um projeto de roupeiros). Há também uma **"Casa de cliente de exemplo"** (D-063, pedido do Celso a 2026-12-16; fotos dos projetos 03, 05 e 07, testemunho fictício). Falta a cliente publicar o 1.º artigo no painel e **apagar os dois de exemplo** antes do lançamento. |
| P-06 | **Fotografias em alta resolução** do catálogo | A Ana vai enviar fotos para o site e criar uma Drive com todos os documentos e fotos pedidas. As atuais vêm do Wix. Prioridade (D-030): os quartos e as salas de jantar com foto de catálogo digitalizada (Invicto, Invicto II, Swatch, Guess, Nobre, R. N. Faixa Vertical, Jordânia, Oceano, Mango, Boleada, "Sala de Jantar"…). |
| P-07 | **Fotos da loja, fachada e equipa** | Há uma fachada provisória em `design/assets/loja/fachada.webp`. |
| P-10 | **Projetos realizados:** fotos, localidade e tipo | Para `/projetos` e para a homepage. As localidades estão como marcador. |
| P-12 | **Logótipo vetorial oficial** (SVG, AI ou EPS) | Só há PNG de 500px. A versão negativa foi derivada. |
| P-40 | **Manuais dos fornecedores** | A Ana vai enviar (para a Drive). Servem para dimensões, materiais e acabamentos (P-33, P-36). |

### Funcionalidades e técnica
| # | Pendente | Responsável | Notas |
|---|---|---|---|
| P-39 | **API para proposta de automatização** | Cliente + LT | Aguarda-se a API para preparar a proposta. |
| P-27 | **"Em exposição na loja":** a loja consegue manter esta etiqueta atualizada? | Cliente | Se não conseguir, a etiqueta e o filtro saem (navegacao.md Q7). |
| P-57 | **Email de confirmação a quem pede** (D-086, esboço 49) | LT | **Em rascunho no n8n (2026-12-17), por publicar:** o nó "Preparar email e lead" monta a confirmação e os nós "Enviar confirmação?" (IF, sem possível spam) e "Confirmação ao cliente" (SMTP Gmail da loja, continua se falhar) vêm depois do email da loja. Falta juntar o IF "Lead para o Go Data?" da D-088 (o conetor do n8n desligou-se antes), publicar o fluxo e testar com um pedido "TESTE" para um email próprio (apagar a lead no Go Data). Cópia do texto em [n8n/email-confirmacao.md](n8n/email-confirmacao.md). |
| P-58 | **Números do Início do painel** (D-087) | LT | Feito no site; `WEBHOOK_METRICAS` já está na Vercel (Production, 2026-12-17). **Por fazer:** publicar o fluxo dos pedidos (o mesmo rascunho da P-57, agora também com o nó "Contar o pedido") e o fluxo "[Site Galerias Impacto] Métricas do painel"; até lá, o cartão dos pedidos diz "Não foi possível ler agora.". As visitas ficam para o lançamento (`PLAUSIBLE_API_KEY`, em [lancamento.md](lancamento.md)). |
| P-50 | **Dados legais em falta:** nome legal da empresa e NIPC (Termos e Condições); entidade de resolução alternativa de litígios (RAL, Lei 144/2015); confirmar que a secção "Decisões automatizadas" pode sair da Política de Privacidade; validação jurídica das 3 páginas. | Cliente | As páginas já existem (D-038), com "[… a confirmar]" no lugar dos dados. Alterar em `src/data/legal.ts`. |

## ⚪ Podem esperar

| # | Pendente | Responsável | Notas |
|---|---|---|---|
| P-20 | **Venda online** (carrinho, checkout) | Cliente | Fora de âmbito na v1 (spec §9). |
| P-21 | **Prazo e orçamento** do projeto | Cliente + LT | |
| P-22 | **Análise manual** de Vitra, Crate & Barrel e Land-book | LT | Bloqueiam pedidos automáticos. |
| P-54 | **Blog: bloco "Ambiente"** (D-063, esboço 35) | LT | Foto a meio do artigo com pontos numerados sobre as peças (os pontos da Inspiração, D-019) e a lista das peças por baixo; no painel, a loja marca cada ponto com um clique na foto. Fica para depois do lançamento. |

## 🔧 Ajustes finais (rever antes do lançamento)

Notas que não bloqueiam a construção. Resolvem-se todas no fim, numa só ronda.

| # | Ajuste | Notas |
|---|---|---|
| P-44 | **Nomes dos 11 produtos com código do fornecedor** (Aparador ref. R_580688R_E… e 3 vitrines) e confirmação das subcategorias de Quartos e Salas de jantar | Ficaram como "Aparador (ref. …)" e "Vitrine (ref. …)" (D-030). A Ana dá os nomes e confirma também "Quarto Toronto" vs "Quarto de Casal Toronto". |
| P-45 | **Colchões "Match Hydra/Mira/Moon/Orion" e "Colchão Hydra/Mira/Moon/Orion"**: são o mesmo colchão? E as colagens de catálogo em Entrada ("Consolas: Ondas/Lake/Obelix mate"…): separar por modelo? | Por agora ficam como no site (D-031). Com as fotos da Ana (P-06), cada modelo pode ter o seu cartão. |
| P-46 | **Perguntas frequentes em falta:** formas de pagamento, prazos de entrega e garantia dos colchões | As respostas sobre entregas a mais de 30 km e sobre não mostrar preços foram confirmadas (D-082). Juntar as novas em `src/data/perguntas.ts`. |
| P-47 | **Fotos de fornecedores (Movimar, Moher):** confirmar com o cliente que pode usá-las no site (normalmente os revendedores podem). | Antes de as publicar nas páginas por medida e nos produtos novos. |
| P-48 | **Características dos produtos Moher** (35, D-036): motores (relax, elevatório, giratório), medidas, tecidos e cores. Pedir ao cliente o catálogo ou as fichas do fornecedor. | Os produtos já estão online, só com fotos e nome. |
| P-51 | **Fotos por usar na pasta `Fotos/`** (revistas a 2026-12-14): 2 vídeos Moher (Nordic, Toledo XL). O modelo **Chicago** (cadeirão e sofá 2,5 lugares) só tem desenhos com medidas: pedir fotos ao cliente se o quiser no site. | Fotos de fornecedor só em heróis e blocos, nunca em "Projetos" (D-035). As 2 fotos camel do Toledo XL já entraram na galeria. As cozinhas Movimar entraram na secção Inspiração de Cozinhas por medida (D-040); 19 renders de roupeiros Movimar na de Roupeiros por medida (D-041). |
| P-49 | **Campanha para a página Promoções:** o site atual não tem página de promoções (`/promocoes` dá 404; só há a frase "Promoções vantajosas"). Pedir ao cliente a campanha atual ou a próxima: produtos, descontos, datas e fotos. | A página e o link "Promoções" no menu só se fazem quando houver campanha ativa (navegacao.md, Q5). Até lá, o link fica escondido. |
| P-29 | **Fotos pequenas nas categorias:** sofás (756px), colchões (900px), salas de jantar (1000px) | Ampliadas e tratadas (esboço 03b), mas originais maiores seriam melhores (ligado a P-06). Quartos já tem foto nova em alta resolução. |
| P-30 | **Originais sem marca de água:** cozinha-05, cozinha-06, cozinha-18, ripados e sofás | Por agora a marca de água foi cortada da imagem (`design/assets/heroi/`, `design/assets/categorias/`; nas páginas de Cozinhas e Portas e chão foram cortados os 18% de baixo das 53 fotos, D-029). Com os originais, deixa de ser preciso cortar. |
| P-33 | **Acabamentos dos roupeiros e cozinhas:** lista e amostras (cores, materiais, portas) | Previstos na spec para "Soluções por medida". O site atual não tem esta informação. Pedir ao cliente. Também faltam textos próprios e testemunhos de cozinhas e de portas e chão (D-029). |
| P-35 | **Cadeirão Trade e Cadeirão Home** têm fotos praticamente iguais no site atual | Confirmar se são dois produtos diferentes ou se é a mesma foto por engano, e pedir a foto certa. Confirmar também a subcategoria atribuída a cada produto (D-022). |
| P-36 | **Dimensões e materiais dos produtos** | Previstos na spec §5.3. O site atual só tem uma lista de características em alguns produtos. A página de produto mostra-os quando existirem. |
| P-43 | **Tirar o `noindex` no lançamento** | Passo a passo em [lancamento.md](lancamento.md). Retirar o cabeçalho `X-Robots-Tag` de `vercel.json` quando o domínio passar para o site novo. No mesmo dia: verificar o domínio no Google Search Console e enviar o sitemap; ligar o site à ficha do Google da loja (P-34); juntar o site ao Bing Webmaster Tools (importar do Search Console) e enviar o sitemap, porque o ChatGPT pesquisa sobretudo no índice do Bing; o IndexNow já está construído (D-068) e liga-se sozinho quando o domínio servir o site novo: confirmar nos registos da Vercel, depois da primeira publicação, uma linha "IndexNow 200" ou "202". Antes de mudar o domínio, voltar a correr `node scripts/redirecionar-produtos.mjs` (301 dos produtos antigos, D-084) se a loja mudou produtos no painel. |

## Resolvidos

| # | Pendente | Decisão |
|---|---|---|
| P-56 | Marca "Possível spam" no assunto do email; a lead vai para o Go Data? | D-088: o assunto leva "[Possível spam] " e a lead não vai para o Go Data. Falta o IF no rascunho do n8n (está na P-57). |
| P-05 | Domínio nas Páginas Amarelas | D-085: o domínio está na WebHS, na conta da Galerias Impacto; no lançamento, os nameservers passam para a Vercel ([lancamento.md](lancamento.md)). |
| P-11 | Confirmar os 4 passos do processo por medida | D-082: confirmados (visita à loja → medição → projeto e orçamento → montagem). |
| P-13 | Endereço do Facebook | D-082: facebook.com/galeriasimpactoo, no rodapé e nos dados para o Google. |
| P-26 | Marcas para o filtro dos colchões | D-082: não se faz o filtro por marca. |
| P-32 | Rótulo do 212 588 975 | D-082: "Geral". |
| P-34 | Morada: nome exato da rua | D-082: "Rua Cidade Lourenço Marques", sem "de" (como já estava no site). |
| P-55 | Meta Pixel | D-067: ID `592370392784012` em `PUBLIC_META_PIXEL_ID` na Vercel (Config, Production); barra de cookies no site em testes e PageView confirmado pelo Celso em "Testar eventos" da Meta (2026-12-16). |
| P-02 | Aprovação da mockup da homepage (v2) | Ultrapassado: o site foi construído e aprovado por esboços (`design/esbocos/`), 2026-12-16. |
| P-04 | Catálogo: quantos produtos e categorias | Ultrapassado: o catálogo foi migrado do site atual (D-022, D-030) e a loja gere-o no painel (D-057). |
| P-23 | Mockups das restantes páginas | Ultrapassado: as páginas foram construídas a partir de esboços aprovados, 2026-12-16. |
| P-52 | Email de alerta dos pedidos do site | D-055: palavra-passe de aplicação na credencial `SMTP Gmail Galerias Impacto` (2026-12-16); teste com a lead "TESTE site – apagar" no Go Data (apagada a 2026-12-16) e email aceite; fluxo "[Site Galerias Impacto] Pedidos do site" publicado. A mesma credencial envia o email de recuperar a palavra-passe do painel (D-065, testado). |
| P-38 | Blog | D-056: sem blog (o site atual também não tem). Reaberto como P-53 (D-060). |
| P-42 | Formulários na Vercel | D-054: função `api/contacto.js` → fluxo n8n → email da loja + LT Go Data (sem a Patrícia). |
| P-14 | Formulários: para onde vão os pedidos e anti-spam | D-054: galeriasimpacto1@gmail.com e LT Go Data; anti-spam com bilhete assinado, campo isco e limite por IP. |
| P-16 | Página `/inspiracao` | D-039: feita com os 5 ambientes já aprovados (D-019), um por baixo do outro. |
| P-18 | Textos legais: termos, privacidade e cookies | D-038: Privacidade com o texto do site atual (corrigido); Termos e Cookies propostos e aprovados; sem barra de cookies. Dados em falta na P-50. |
| P-28 | Perguntas frequentes: lista de perguntas e respostas | D-033: 11 perguntas aprovadas pelo Celso, feitas com factos do site; 2 respostas a confirmar com o cliente (P-46). |
| P-41 | Esboço das alterações da reunião | D-028 (2026-12-14): esboço 12 aprovado e construído |
| P-03 | Preços nos produtos | D-026 (2026-11-23): sem preços, só o produto e "Pedir orçamento" |
| P-08 | Foto de cozinha | 2026-11-02: 15 fotos do site atual em `design/assets/site-atual/cozinhas/` (mais 15 de portas e chão) |
| P-19 | Login/registo: remover? | D-012 (2026-11-02): removido |
| P-24 | Contas: Sanity e Plausible | D-045: Sanity na conta da LT (plano grátis). Plausible continua por criar quando o domínio passar para a Vercel. |
| P-25 | Quem atualiza o catálogo | 2026-11-03: o cliente, através do backoffice (P-37) |
| P-09 | Mais testemunhos reais | D-021 (2026-11-02): os 12 testemunhos do carrossel do site atual |
| P-17 | Filtros de categoria | D-011 (2026-11-02): filtros de navegacao.md §2 |
| P-01 | Stack técnica: framework, CMS e alojamento | D-010 (2026-11-02): Astro + Sanity + Netlify |
| P-15 | Analítica: GA4 ou Plausible? | D-010 (2026-11-02): Plausible |
| — | Site em Wix ou à medida? | D-007 (2026-10-26): à medida |
| — | Animações: manual ou moodboard? | D-006 (2026-10-26): segue-se o moodboard |
