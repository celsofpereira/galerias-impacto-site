# Brief — Site Galerias Impacto

> Resumo de uma página para quem entra no projeto. O detalhe está em [spec.md](spec.md).
> Atualizado: 2026-11-02.

## Cliente
**Galerias Impacto**: loja de mobiliário em Corroios, Seixal, desde 1990. Vende quartos, salas, sofás e colchões e, sobretudo, **roupeiros e cozinhas por medida**. É uma loja de bairro, próxima e de confiança, que aposta na melhor relação qualidade-preço.

**Agência:** LT Marketing Digital (projeto Compasso), também autora do manual de marca.

## Problema
O site atual ([galeriasimpacto.com](https://www.galeriasimpacto.com/), em Wix) é um catálogo sem preços, com textos-modelo por corrigir e erros nos contactos. Não transmite a qualidade da loja nem leva o visitante a pedir orçamento ou a visitar a loja.

## Objetivo
Um site **premium comercial**, desenvolvido à medida, que combine:
- o impacto visual de uma marca de interiores;
- a navegação fácil de um bom retalhista;
- um percurso claro até ao **pedido de orçamento, à chamada ou WhatsApp e à visita à loja**.

Conceito de trabalho: **"Impacto Living — Design para viver melhor"**. O nome da marca não muda.

## Público
Famílias e casais da Margem Sul (Seixal, Corroios, Amora, Almada, Barreiro) que estão a mobilar ou a renovar a casa. Usam sobretudo o telemóvel e quase sempre decidem na loja.

## Como medimos o sucesso
- Pedidos de orçamento (formulário, WhatsApp e chamadas `tel:`).
- Cliques em "Como chegar" e pedidos de visita.
- Qualquer categoria a ≤ 2 cliques de qualquer página.
- Core Web Vitals "bom" e WCAG 2.2 AA.

## Âmbito
| Fase | Conteúdo | Estado |
|---|---|---|
| 1. Mockup | Homepage (desktop + mobile) para apresentar ao cliente | Feita (v2), falta aprovação |
| 2. Construção | Homepage, categorias, produto, landings por medida, serviços, sobre, contactos, orçamento, páginas legais, redirecionamentos 301 | A iniciar |
| 3. Lançamento | Migração de conteúdos, testes (acessibilidade, performance, browsers), SEO local | — |

**Fora de âmbito na v1:** venda online, área de cliente e outros idiomas (a confirmar, ver [pendentes.md](pendentes.md)).

## Regras que não se negoceiam
- Tokens de [design/tokens.css](design/tokens.css), nunca hex soltos.
- Nunca texto branco sobre laranja; um só botão laranja por ecrã; cantos retos por omissão.
- PT-PT (AO90), tratamento por "você", tom do manual de marca.
- Dados da loja exatamente como na secção 7.3 da spec.

## Onde está cada coisa
| Ficheiro | Para quê |
|---|---|
| [spec.md](spec.md) | Especificação completa: páginas, design, conteúdos, requisitos técnicos |
| [navegacao.md](navegacao.md) | Estrutura do menu, catálogo, URLs e redirecionamentos |
| [decisoes.md](decisoes.md) | Registo das decisões tomadas, com data e motivo |
| [pendentes.md](pendentes.md) | O que falta decidir ou receber, e quem é responsável |
| [memory.md](memory.md) | Contexto e notas de trabalho (site atual, URLs antigos) |
| [design/](design/) | Manual de marca, moodboard, tokens, mockups e fotografias |
