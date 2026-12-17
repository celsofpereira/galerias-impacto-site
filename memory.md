# Memory — Projeto Galerias Impacto

Contexto e notas de trabalho que não são decisões nem pendentes.
- Decisões → [decisoes.md](decisoes.md)
- Pendentes → [pendentes.md](pendentes.md)
- Resumo do projeto → [brief.md](brief.md)

## Contexto
- Cliente: Galerias Impacto — mobiliário, Corroios/Seixal, desde 1990.
- Agência: LT Marketing Digital (autora do manual de marca).
- Site atual: https://www.galeriasimpacto.com/ — aparentemente Wix, créditos "Páginas Amarelas". Catálogo sem preços, com login/registo.
- Direção criativa: "Premium comercial · impacto visual e resultados comerciais · animação equilibrada". Conceito "Impacto Living".
- Logótipos atuais só em PNG 500px; a versão negativa foi derivada — **falta o vetorial oficial** (P-12).
- No site atual, o 917 041 180 aparece com link para 929 143 784 (erro a corrigir).

## Notas
- **2026-11-02** — Projeto reorganizado: decisões e pendentes saíram deste ficheiro para `decisoes.md` e `pendentes.md`; criado `brief.md`. A foto da fachada passou da raiz para `design/assets/loja/fachada.webp`.

### URLs do site atual (para redirecionamentos 301)
```
/contactos
/pecas-de-mobiliario-diversas  /sapateiras-e-consolas  /camiseiros-e-espelhos  /bengaleiros-e-cabides
/quartos  /quartos-camas  /quartos-mesas-cabeceira  /quarto-comodas
/universo-do-sono
/salas-de-jantar  /aparadores-salas-de-jantar  /mesas-de-refeicao-salas-de-jantar  /salas-de-jantar-cadeiras  /vitrines-salas-de-jantar
/sala-de-estar  /base-tv-sala-de-estar  /mesas-de-centro-salas-de-estar  /estantes-salas-de-estar
/sofas  /sofas-3-2-lugares-sofas-cama  /sofas-chaiselong-sofas-canto  /cadeiroes-poltronas-poufs
/cozinhas-por-medida  /roupeiros-por-medida  /portas-e-chao  /transporte-montagem
/politica-privacidade
```
Mais 6 páginas que só estavam no sitemap do Wix (D-084): `/roupeiros-personalizados-por-medida`, `/roupeiros-standarizados`, `/cabeceiras`, `/camas-articuladas`, `/artigos-descanso`, `/bases-para-camas`.
Mais 14 dos 301 que o Wix já tinha (Gerenciador de Redirecionamento, 12 entradas, 2026-12-17): endereços com os acentos cortados (`/colch-es`, `/sof-s`, `/pe-as-diversas`, `/promo-es`…) e `/política-de-…`, `/termos-e-condições`; mais `/politica-cookies` e `/termos-condicoes`. `/promo-es` vai para o início enquanto não há página de promoções (P-49).
**673 páginas de produto** `/product-page/…` da loja Wix (D-084): os 301 são gerados por `node scripts/redirecionar-produtos.mjs` a partir de `design/site-atual/produtos-sitemap.xml`. Voltar a correr antes do lançamento se a loja tiver mudado nomes ou apagado produtos no painel (um 301 para um produto que já não existe dá 404).

## Site em testes (Vercel da Galerias Impacto)
- **https://galerias-impacto-site-rosy.vercel.app** (projeto `galerias-impacto/galerias-impacto-site`, D-052).
- **2026-12-16:** o projeto antigo na equipa da LT (`lt-marketing-digital-servicos/galerias-impacto-site`) continuava ligado ao mesmo repositório e ficava com `galerias-impacto-site.vercel.app`, **sem variáveis** (painel "não configurado", formulários com erro). O Celso apagou-o; desde então esse endereço dá 404. Se o painel disser que faltam variáveis, ver primeiro se há outro projeto Vercel ligado ao repositório (`gh api repos/celsofpereira/galerias-impacto-site/commits/<sha>/statuses`).

## Repositório
- GitHub (público desde D-052): https://github.com/celsofpereira/galerias-impacto-site — ramo `main`. Ligado em 2026-11-02.

## Site Compasso como referência (2026-11-23)
- Pré-visualização: https://site-compasso-git-alteracoes-lt-marketing-digital-servicos.vercel.app/ (protegida; abre-se pela Vercel da equipa LT).
- A aproveitar: formulário aberto no fim da homepage, envio por `/api/contacto` → n8n (P-42), fita laranja a correr, passos animados em ciclo (mais lentos para 50+), barra de progresso do scroll, pino do mapa com ondas, nota do Google nos testemunhos.
- A evitar para o público 50+: títulos palavra a palavra, botões magnéticos, inclinação 3D, partículas.
- Inspiração da homepage: a cliente quer o foco em **roupeiros, salas de jantar e quartos** (P-41).
