# Pendentes — Site Galerias Impacto

O que falta decidir, receber ou fazer. Quando um ponto fica resolvido, regista-se a decisão em [decisoes.md](decisoes.md) e o ponto passa para "Resolvidos", com a referência da decisão.

**Responsável:** Cliente = Galerias Impacto · LT = LT Marketing Digital
**Prioridade:** 🔴 bloqueia a construção · 🟠 necessário antes do lançamento · ⚪ pode esperar

> Atualizado: 2026-11-23 (reunião com a Ana, D-026).

## 🔴 Bloqueiam o início da construção

| # | Pendente | Responsável | Notas |
|---|---|---|---|
| P-02 | **Aprovação da mockup da homepage** (v2) | Cliente | Registar a data e as alterações pedidas. |
| P-04 | **Catálogo:** quantos produtos e categorias? Há exportação ou ficheiro? | Cliente | Define o modelo de dados e o esforço de migração. |
| P-05 | **Domínio:** está nas Páginas Amarelas | Cliente | A Ana dá ao Celso os dados das Páginas Amarelas para passar o domínio para as Galerias Impacto. Resolver a situação com as Páginas Amarelas. O alojamento já está decidido (Netlify, D-010). |
| P-37 | **Backoffice próprio** para o cliente gerir o site (D-057, esboço 32; substitui o Sanity da D-045) | LT | Feito: `/admin`, `api/admin/*`, conteúdo em `src/conteudo/`. Variáveis na Vercel da Galerias e contas criadas (loja galeriasimpacto1@gmail.com e LT celsofpereira.lt@gmail.com, 2026-12-16); entrada, leitura e "Publicar" testados no site em testes (2026-12-16: um rascunho publicado e apagado, commits bd9ec23 e be745c1). Guia para a loja: [Guia do painel do site Galerias Impacto](https://claude.ai/artifact/CkTxX92KYyhRa6ogPXjUrp). Painel redesenhado (D-064) e guia atualizado (2026-12-16). Recuperar a palavra-passe por email (D-065): falta a variável `WEBHOOK_RECUPERAR` na Vercel (valor em `.env.example`) e o envio de emails da P-52; depois, testar com a conta da LT. **Falta:** entregar à loja a palavra-passe e o guia (em PDF), **só no fim, como último passo antes do lançamento** (decisão do Celso, 2026-12-16). |

## 🟠 Necessários antes do lançamento

### Conteúdos (cliente)
| # | Pendente | Notas |
|---|---|---|
| P-53 | **Blog: primeiro artigo** (D-060, D-061) | Cliente | Blog construído (esboço 33): `/blog`, `/blog/[artigo]` e ecrã "Artigos" no painel. Há um **"Artigo de exemplo"** (pedido do Celso a 2026-12-16, para ver o blog no site em testes; foto de um projeto de roupeiros). Há também uma **"Casa de cliente de exemplo"** (D-063, pedido do Celso a 2026-12-16; fotos dos projetos 03, 05 e 07, testemunho fictício). Falta a cliente publicar o 1.º artigo no painel e **apagar os dois de exemplo** antes do lançamento. |
| P-52 | **Email de alerta dos pedidos do site** (D-055) | Cliente + LT | À espera da cliente: palavra-passe de aplicação do Gmail galeriasimpacto1@gmail.com (com verificação em dois passos). Depois: credencial SMTP `SMTP Gmail Galerias Impacto` no n8n (smtp.gmail.com, 465, SSL), escolhê-la no nó "Email para a loja", **Publish** do fluxo "[Site Galerias Impacto] Pedidos do site" e pedido de teste (lead "TESTE site – apagar" no Go Data). A mesma credencial envia o email de recuperar a palavra-passe do painel (D-065, fluxo "[Site Galerias Impacto] Recuperar palavra-passe do painel", já publicado): a credencial já existe, mas o Gmail recusa a palavra-passe (teste de 2026-12-16), por isso falta pôr lá a palavra-passe de aplicação. Até lá a versão publicada usa o Gmail da LT, que está desligado: os formulários mostram o aviso de erro com o telefone. |
| P-06 | **Fotografias em alta resolução** do catálogo | A Ana vai enviar fotos para o site e criar uma Drive com todos os documentos e fotos pedidas. As atuais vêm do Wix. Prioridade (D-030): os quartos e as salas de jantar com foto de catálogo digitalizada (Invicto, Invicto II, Swatch, Guess, Nobre, R. N. Faixa Vertical, Jordânia, Oceano, Mango, Boleada, "Sala de Jantar"…). |
| P-07 | **Fotos da loja, fachada e equipa** | Há uma fachada provisória em `design/assets/loja/fachada.webp`. |
| P-10 | **Projetos realizados:** fotos, localidade e tipo | Para `/projetos` e para a homepage. As localidades estão como marcador. |
| P-11 | **Confirmar os 4 passos do processo por medida** (visita → medição → projeto → montagem) | |
| P-12 | **Logótipo vetorial oficial** (SVG, AI ou EPS) | Só há PNG de 500px. A versão negativa foi derivada. |
| P-40 | **Manuais dos fornecedores** | A Ana vai enviar (para a Drive). Servem para dimensões, materiais e acabamentos (P-33, P-36). |
| P-13 | **Redes sociais:** confirmar o endereço do Facebook | No site: instagram.com/galeriasimpacto. O Facebook aparece como `galeriasimpacto` ou `galeriasimpactoo`. |

### Funcionalidades e técnica
| # | Pendente | Responsável | Notas |
|---|---|---|---|
| P-39 | **API para proposta de automatização** | Cliente + LT | Aguarda-se a API para preparar a proposta. |
| P-26 | **Marcas:** com que marcas trabalha a loja (por exemplo, Molaflex)? | Cliente | Para o filtro "Marca" nos colchões (navegacao.md Q6). |
| P-27 | **"Em exposição na loja":** a loja consegue manter esta etiqueta atualizada? | Cliente | Se não conseguir, a etiqueta e o filtro saem (navegacao.md Q7). |
| P-50 | **Dados legais em falta:** nome legal da empresa e NIPC (Termos e Condições); entidade de resolução alternativa de litígios (RAL, Lei 144/2015); confirmar que a secção "Decisões automatizadas" pode sair da Política de Privacidade; validação jurídica das 3 páginas. | Cliente | As páginas já existem (D-038), com "[… a confirmar]" no lugar dos dados. Alterar em `src/data/legal.ts`. |

## ⚪ Podem esperar

| # | Pendente | Responsável | Notas |
|---|---|---|---|
| P-20 | **Venda online** (carrinho, checkout) | Cliente | Fora de âmbito na v1 (spec §9). |
| P-21 | **Prazo e orçamento** do projeto | Cliente + LT | |
| P-22 | **Análise manual** de Vitra, Crate & Barrel e Land-book | LT | Bloqueiam pedidos automáticos. |
| P-23 | **Mockups das restantes páginas** (categoria, produto, landing por medida, contactos) | LT | Spec §10, entregáveis 1 e 2. |
| P-54 | **Blog: bloco "Ambiente"** (D-063, esboço 35) | LT | Foto a meio do artigo com pontos numerados sobre as peças (os pontos da Inspiração, D-019) e a lista das peças por baixo; no painel, a loja marca cada ponto com um clique na foto. Fica para depois do lançamento. |

## 🔧 Ajustes finais (rever antes do lançamento)

Notas que não bloqueiam a construção. Resolvem-se todas no fim, numa só ronda.

| # | Ajuste | Notas |
|---|---|---|
| P-44 | **Nomes dos 11 produtos com código do fornecedor** (Aparador ref. R_580688R_E… e 3 vitrines) e confirmação das subcategorias de Quartos e Salas de jantar | Ficaram como "Aparador (ref. …)" e "Vitrine (ref. …)" (D-030). A Ana dá os nomes e confirma também "Quarto Toronto" vs "Quarto de Casal Toronto". |
| P-45 | **Colchões "Match Hydra/Mira/Moon/Orion" e "Colchão Hydra/Mira/Moon/Orion"**: são o mesmo colchão? E as colagens de catálogo em Entrada ("Consolas: Ondas/Lake/Obelix mate"…): separar por modelo? | Por agora ficam como no site (D-031). Com as fotos da Ana (P-06), cada modelo pode ter o seu cartão. |
| P-46 | **Perguntas frequentes por confirmar com o cliente:** (1) entregas a mais de 30 km: "em qualquer ponto do país, com viaturas próprias; o custo fica no orçamento"; (2) "Porque é que o site não mostra preços?" (móveis ajustáveis em medidas, cores e acabamentos). Faltam ainda respostas sobre formas de pagamento, prazos de entrega e garantia dos colchões. | Já estão online (D-033). Ajustar em `src/data/perguntas.ts`. |
| P-47 | **Fotos de fornecedores (Movimar, Moher):** confirmar com o cliente que pode usá-las no site (normalmente os revendedores podem). | Antes de as publicar nas páginas por medida e nos produtos novos. |
| P-48 | **Características dos produtos Moher** (35, D-036): motores (relax, elevatório, giratório), medidas, tecidos e cores. Pedir ao cliente o catálogo ou as fichas do fornecedor. | Os produtos já estão online, só com fotos e nome. |
| P-51 | **Fotos por usar na pasta `Fotos/`** (revistas a 2026-12-14): 2 vídeos Moher (Nordic, Toledo XL). O modelo **Chicago** (cadeirão e sofá 2,5 lugares) só tem desenhos com medidas: pedir fotos ao cliente se o quiser no site. | Fotos de fornecedor só em heróis e blocos, nunca em "Projetos" (D-035). As 2 fotos camel do Toledo XL já entraram na galeria. As cozinhas Movimar entraram na secção Inspiração de Cozinhas por medida (D-040); 19 renders de roupeiros Movimar na de Roupeiros por medida (D-041). |
| P-49 | **Campanha para a página Promoções:** o site atual não tem página de promoções (`/promocoes` dá 404; só há a frase "Promoções vantajosas"). Pedir ao cliente a campanha atual ou a próxima: produtos, descontos, datas e fotos. | A página e o link "Promoções" no menu só se fazem quando houver campanha ativa (navegacao.md, Q5). Até lá, o link fica escondido. |
| P-29 | **Fotos pequenas nas categorias:** sofás (756px), colchões (900px), salas de jantar (1000px) | Ampliadas e tratadas (esboço 03b), mas originais maiores seriam melhores (ligado a P-06). Quartos já tem foto nova em alta resolução. |
| P-30 | **Originais sem marca de água:** cozinha-05, cozinha-06, cozinha-18, ripados e sofás | Por agora a marca de água foi cortada da imagem (`design/assets/heroi/`, `design/assets/categorias/`; nas páginas de Cozinhas e Portas e chão foram cortados os 18% de baixo das 53 fotos, D-029). Com os originais, deixa de ser preciso cortar. |
| P-33 | **Acabamentos dos roupeiros e cozinhas:** lista e amostras (cores, materiais, portas) | Previstos na spec para "Soluções por medida". O site atual não tem esta informação. Pedir ao cliente. Também faltam textos próprios e testemunhos de cozinhas e de portas e chão (D-029). |
| P-34 | **Morada e mapa:** link oficial da ficha do Google da loja e nome exato da rua | O GPS do site atual (38.642084, -9.158079) cai na Praceta Cidade do Lobito, a ~45 m. O "Como chegar" passou a usar a morada e o nome da loja. Nos mapas a rua é "Rua Cidade de Lourenço Marques" (com "de"), e o texto "sobre" do site também usa "de"; o rodapé do site não. Confirmar com o cliente qual usar e o link do Google Business. |
| P-35 | **Cadeirão Trade e Cadeirão Home** têm fotos praticamente iguais no site atual | Confirmar se são dois produtos diferentes ou se é a mesma foto por engano, e pedir a foto certa. Confirmar também a subcategoria atribuída a cada produto (D-022). |
| P-36 | **Dimensões e materiais dos produtos** | Previstos na spec §5.3. O site atual só tem uma lista de características em alguns produtos. A página de produto mostra-os quando existirem. |
| P-43 | **Tirar o `noindex` no lançamento** | Retirar o cabeçalho `X-Robots-Tag` de `vercel.json` quando o domínio passar para o site novo. |
| P-32 | **Rótulo do 212 588 975:** "Assistente de direção" (site) ou "Geral" (spec antiga)? | Confirmar com o cliente. |

## Resolvidos

| # | Pendente | Decisão |
|---|---|---|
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
