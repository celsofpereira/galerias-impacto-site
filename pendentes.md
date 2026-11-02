# Pendentes — Site Galerias Impacto

O que falta decidir, receber ou fazer. Quando um ponto fica resolvido, regista-se a decisão em [decisoes.md](decisoes.md) e o ponto passa para "Resolvidos", com a referência da decisão.

**Responsável:** Cliente = Galerias Impacto · LT = LT Marketing Digital
**Prioridade:** 🔴 bloqueia a construção · 🟠 necessário antes do lançamento · ⚪ pode esperar

> Atualizado: 2026-11-02.

## 🔴 Bloqueiam o início da construção

| # | Pendente | Responsável | Notas |
|---|---|---|---|
| P-01 | **Stack técnica:** framework, CMS e alojamento | LT | Decidido que é à medida (D-007). Falta escolher a tecnologia e quem atualiza o catálogo. Depois de decidir, preencher "Stack" e "Comandos" no `CLAUDE.md`. |
| P-02 | **Aprovação da mockup da homepage** (v2) | Cliente | Registar a data e as alterações pedidas. |
| P-03 | **Preços:** mostrar nos produtos ou só "Pedir orçamento"? | Cliente | Afeta o `ProductCard`, a página de produto e os filtros. |
| P-04 | **Catálogo:** quantos produtos e categorias? Há exportação ou ficheiro? | Cliente | Define o modelo de dados e o esforço de migração. |
| P-05 | **Domínio e alojamento:** quem gere o domínio e o DNS? | Cliente | Necessário para o ambiente de testes e o lançamento. |

## 🟠 Necessários antes do lançamento

### Conteúdos (cliente)
| # | Pendente | Notas |
|---|---|---|
| P-06 | **Fotografias em alta resolução** do catálogo | As atuais vêm do Wix. Avaliar se é preciso uma sessão fotográfica. |
| P-07 | **Fotos da loja, fachada e equipa** | Há uma fachada provisória em `design/assets/loja/fachada.webp`. |
| P-08 | **Foto de cozinha** para a homepage e a landing de cozinhas | Está como marcador na mockup. |
| P-09 | **Mais 2 testemunhos reais**, com autorização | Só existe o de Carla Sousa. |
| P-10 | **Projetos realizados:** fotos, localidade e tipo | Para `/projetos` e para a homepage. As localidades estão como marcador. |
| P-11 | **Confirmar os 4 passos do processo por medida** (visita → medição → projeto → montagem) | |
| P-12 | **Logótipo vetorial oficial** (SVG, AI ou EPS) | Só há PNG de 500px. A versão negativa foi derivada. |
| P-13 | **Redes sociais:** contas de Instagram e Facebook | |

### Funcionalidades e técnica
| # | Pendente | Responsável | Notas |
|---|---|---|---|
| P-14 | **Formulários:** para onde vão os pedidos (email, CRM)? Que anti-spam? | Cliente + LT | Email atual: galeriasimpacto1@gmail.com |
| P-15 | **Analítica:** GA4 ou Plausible? | LT | Eventos: orçamento, WhatsApp, `tel:`, "Como chegar". Com GA4 é preciso banner de consentimento. |
| P-16 | **Páginas `/inspiracao` e `/projetos`:** entram na v1? | Cliente + LT | Dependem de P-10. |
| P-17 | **Filtros de categoria:** além da subcategoria, filtrar por material, cor ou preço? | LT | Depende de P-03 e P-04. |
| P-18 | **Textos legais:** termos, privacidade e cookies | Cliente | Ligação ao Livro de Reclamações. |

## ⚪ Podem esperar

| # | Pendente | Responsável | Notas |
|---|---|---|---|
| P-19 | **Login/registo:** remover? | Cliente | Existe no site atual. Proposta: remover na v1. |
| P-20 | **Venda online** (carrinho, checkout) | Cliente | Fora de âmbito na v1 (spec §9). |
| P-21 | **Prazo e orçamento** do projeto | Cliente + LT | |
| P-22 | **Análise manual** de Vitra, Crate & Barrel e Land-book | LT | Bloqueiam pedidos automáticos. |
| P-23 | **Mockups das restantes páginas** (categoria, produto, landing por medida, contactos) | LT | Spec §10, entregáveis 1 e 2. |

## Resolvidos

| # | Pendente | Decisão |
|---|---|---|
| — | Site em Wix ou à medida? | D-007 (2026-10-26): à medida |
| — | Animações: manual ou moodboard? | D-006 (2026-10-26): segue-se o moodboard |
