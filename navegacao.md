# Navegação — Site Galerias Impacto

> Estado: **v1.0, aprovada a 2026-11-02** (D-011). Substitui o mapa da [spec.md](spec.md) §4.
> Fonte no código: [src/data/navegacao.ts](src/data/navegacao.ts). O cabeçalho, o mega-menu, o menu mobile e o rodapé leem desse ficheiro. Qualquer alteração aqui tem de passar também para lá.
> Os ❓ que ficam dependem só de informação do cliente (ver [pendentes.md](pendentes.md)).

## 1. Princípio

O site funciona como uma **loja online sem checkout**:

| Loja online | Galerias Impacto |
|---|---|
| Carrinho | **Lista de orçamento** ❓ (ver Q1) |
| "Comprar" | **"Adicionar ao orçamento"** · "Pedir orçamento" · WhatsApp · Ligar |
| Checkout | Formulário de pedido de orçamento com os produtos da lista |
| Conta de cliente | Não existe (P-19) |
| Envio | Entrega e montagem grátis até 30 km · transporte para todo o país |

O catálogo tem **três níveis**: categoria → subcategoria → produto. Qualquer categoria fica a ≤ 2 cliques de qualquer página (spec §1).

---

## 2. Catálogo

| Categoria | URL | Subcategorias (URL `/categoria/subcategoria`) |
|---|---|---|
| **Quartos** | `/quartos` | Quartos completos (D-030) · Camas · Mesas de cabeceira · Cómodas · Roupeiros → liga a *Roupeiros por medida* |
| **Colchões** ❓ (Q3) | `/colchoes` | Colchões · Bases e estrados · Almofadas, protetores e toppers (D-031) |
| **Salas de estar** | `/salas-de-estar` | Salas de estar completas (D-031) · Bases de TV · Mesas de centro · Estantes |
| **Salas de jantar** | `/salas-de-jantar` | Salas de jantar completas (D-030) · Aparadores · Mesas de refeição · Cadeiras · Vitrines |
| **Sofás** | `/sofas` | Sofás de 3 e 2 lugares · Sofás-cama · Chaiselongs e sofás de canto · Cadeirões, poltronas e pufes · Cadeirões relax e elevatórios (D-036) |
| **Entrada e arrumação** ❓ (Q4) | `/entrada-e-arrumacao` | Consolas · Sapateiras · Móveis de entrada (D-031) · Bengaleiros e cabides. Camiseiros e Espelhos só quando houver produtos. |

**Por medida** (são landing pages com processo e formulário, não listagens de produtos):

| Solução | URL |
|---|---|
| Roupeiros por medida | `/roupeiros-por-medida` |
| Cozinhas por medida | `/cozinhas-por-medida` |
| Portas e chão | `/portas-e-chao` |

### URLs de produto
`/[categoria]/[subcategoria]/[produto]`, por exemplo `/sofas/chaiselongs-e-sofas-de-canto/sofa-lisboa`.
- Cada produto tem **uma categoria principal**, que define o URL canónico e o breadcrumb. Pode aparecer noutras listagens.
- Breadcrumb: Início › Sofás › Chaiselongs e sofás de canto › Sofá Lisboa.
- Separei "Sofás de 3 e 2 lugares" de "Sofás-cama" e "Sapateiras" de "Consolas": no site atual estão juntas, mas quem procura pesquisa por cada uma em separado. Os filtros resolvem as sobreposições.

### Filtros nas listagens
Todas as listagens têm subcategoria (chips), ordenação (novidades, nome) e pesquisa. Filtros extra por categoria ❓ (P-17):
- Sofás: lugares · tipo (fixo, cama, chaiselong, canto) · revestimento · cor
- Camas e colchões: medida (90, 135, 150, 160, 180) · firmeza
- Mesas: forma · extensível · lugares
- Comuns: material · cor · "Por medida" · "Em exposição na loja" ❓

---

## 3. Cabeçalho (desktop)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Orçamento gratuito · Entrega e montagem grátis até 30 km │ Seg–sáb 09h–13h e 15h–19h · 212 588 975 │  ← barra de topo
├──────────────────────────────────────────────────────────────────────────────┤
│ LOGO   Produtos ▾  Por medida ▾  Inspiração  Projetos  Blog  A loja ▾  [🔍 Procurar…]  ♡ Orçamento (2)  [Marcar visita] │
└──────────────────────────────────────────────────────────────────────────────┘
```

| Item | Tipo | Conteúdo |
|---|---|---|
| **Produtos** | Mega-menu | As 6 categorias com as subcategorias, cada uma com "Ver tudo". Coluna de destaque com fotografia ("Novidades" ou a campanha ativa). Faixa de serviços no fundo. |
| **Por medida** | Mega-menu pequeno | Roupeiros · Cozinhas · Portas e chão, com foto · "Como funciona" (os 4 passos) · botão "Pedir orçamento". |
| **Inspiração** | Link | `/inspiracao` (ambientes com produtos clicáveis) ❓ P-16 |
| **Projetos** | Link | `/projetos` ❓ P-16 |
| **Blog** | Link | `/blog` (D-060, D-061). Só aparece quando há pelo menos um artigo publicado; também no menu do telemóvel, na mesma posição. |
| **A loja** | Dropdown | Sobre nós · Serviços · Perguntas frequentes · Contactos e horário |
| **Promoções** | Link condicional | Só aparece quando há uma campanha ativa, ligado no CMS (Q5). |
| Pesquisa | Campo | Sugestões ao escrever: categorias primeiro, depois produtos. |
| Lista de orçamento | Ícone com contador | `/orcamento` (Q1) |
| Marcar visita | Botão contorno | `/contactos#visita`. **Não é laranja**: o laranja fica para o botão principal de cada página. |

O cabeçalho fica transparente sobre o herói só na homepage (spec §6.1).

## 4. Cabeçalho e menu (mobile)

```
┌──────────────────────────────┐
│ LOGO        🔍  📞  ♡(2)  ☰ │
└──────────────────────────────┘
```

Menu lateral **por níveis**: tocar numa categoria abre um painel com as subcategorias e o botão "← Voltar".

```
Nível 1                 Nível 2 (Produtos › Sofás)
─────────────────       ──────────────────────────
Produtos           ›    ← Produtos
Por medida         ›    Ver todos os sofás
Inspiração              Sofás de 3 e 2 lugares
Projetos                Sofás-cama
A loja             ›    Chaiselongs e sofás de canto
─────────────────       Cadeirões, poltronas e pufes
212 588 975             Cadeirões relax e elevatórios
[Marcar visita]
[WhatsApp]
```

O botão de WhatsApp continua fixo em todas as páginas (spec §6.2).

---

## 5. Rodapé (fundo `noite`)

| Produtos | Por medida | Ajuda | A loja | Visite-nos |
|---|---|---|---|---|
| Quartos | Roupeiros por medida | Pedir orçamento | Sobre nós | Morada (spec §7.3) |
| Colchões | Cozinhas por medida | Entrega e montagem | Projetos | Horário completo |
| Salas de estar | Portas e chão | Assistência técnica | Inspiração | Os 4 telefones por departamento |
| Salas de jantar | Como funciona | Perguntas frequentes | Blog (D-061, com artigos publicados) | WhatsApp · email |
| | | | Contactos | |
| Sofás | | | | Como chegar (Google Maps) |
| Entrada e arrumação | | | | Instagram · Facebook (P-13) |

Faixa final: © 2026 Galerias Impacto · Termos e Condições · Política de Privacidade · Política de Cookies · Definições de cookies · **Livro de Reclamações** (logótipo obrigatório).

---

## 6. Mapa completo do site

```
/                                         Homepage
├─ Produtos
│  ├─ /quartos                            + /quartos/[sub]          + /quartos/[sub]/[produto]
│  ├─ /colchoes                           + subcategorias e produtos
│  ├─ /salas-de-estar                     …
│  ├─ /salas-de-jantar                    …
│  ├─ /sofas                              …
│  └─ /entrada-e-arrumacao                …
├─ Por medida
│  ├─ /roupeiros-por-medida
│  ├─ /cozinhas-por-medida
│  └─ /portas-e-chao
├─ /novidades                             Listagem dos produtos marcados como novos
├─ /promocoes                             Só com campanha ativa (Q5)
├─ /inspiracao  + /inspiracao/[ambiente]  ❓ P-16
├─ /projetos    + /projetos/[projeto]     ❓ P-16
├─ /blog        + /blog/2, …  + /blog/[artigo]   Blog (D-061): 12 artigos por página
├─ /pesquisa?q=                           Resultados da pesquisa
├─ /orcamento                             Lista de orçamento + formulário (Q1)
│  └─ /orcamento/enviado                  Confirmação (evento de conversão)
├─ A loja
│  ├─ /sobre
│  ├─ /servicos                           Entrega, montagem, transporte, assistência
│  ├─ /perguntas-frequentes
│  └─ /contactos                          Telefones, mapa, horário, marcar visita
├─ Legal
│  ├─ /termos  ·  /privacidade  ·  /cookies
└─ /404
```

`/pedir-orcamento` (spec §4) passa a ser `/orcamento`: um só sítio para a lista e o formulário.

---

## 7. Redirecionamentos 301 (site atual → novo)

| Antigo | Novo |
|---|---|
| `/quartos` | `/quartos` |
| `/quartos-camas` | `/quartos/camas` |
| `/quartos-mesas-cabeceira` | `/quartos/mesas-de-cabeceira` |
| `/quarto-comodas` | `/quartos/comodas` |
| `/universo-do-sono` | `/colchoes` |
| `/sala-de-estar` | `/salas-de-estar` |
| `/base-tv-sala-de-estar` | `/salas-de-estar/bases-de-tv` |
| `/mesas-de-centro-salas-de-estar` | `/salas-de-estar/mesas-de-centro` |
| `/estantes-salas-de-estar` | `/salas-de-estar/estantes` |
| `/salas-de-jantar` | `/salas-de-jantar` |
| `/aparadores-salas-de-jantar` | `/salas-de-jantar/aparadores` |
| `/mesas-de-refeicao-salas-de-jantar` | `/salas-de-jantar/mesas-de-refeicao` |
| `/salas-de-jantar-cadeiras` | `/salas-de-jantar/cadeiras` |
| `/vitrines-salas-de-jantar` | `/salas-de-jantar/vitrines` |
| `/sofas` | `/sofas` |
| `/sofas-3-2-lugares-sofas-cama` | `/sofas/sofas-3-e-2-lugares` |
| `/sofas-chaiselong-sofas-canto` | `/sofas/chaiselongs-e-sofas-de-canto` |
| `/cadeiroes-poltronas-poufs` | `/sofas/cadeiroes-poltronas-e-pufes` |
| `/pecas-de-mobiliario-diversas` | `/entrada-e-arrumacao` |
| `/sapateiras-e-consolas` | `/entrada-e-arrumacao/sapateiras` |
| `/camiseiros-e-espelhos` | `/entrada-e-arrumacao` (sem produtos, D-031) |
| `/bengaleiros-e-cabides` | `/entrada-e-arrumacao/bengaleiros-e-cabides` |
| `/cozinhas-por-medida` · `/roupeiros-por-medida` · `/portas-e-chao` | iguais |
| `/transporte-montagem` | `/servicos` |
| `/contactos` | `/contactos` |
| `/politica-privacidade` | `/privacidade` |

Os slugs finais dependem das respostas a Q3 e Q4.

---

## 8. Questões (resolvidas a 2026-11-02)

Todas as propostas foram aprovadas. Q6 e Q7 dependem de informação do cliente (P-26 e P-27).

| # | Questão | Decisão |
|---|---|---|
| **Q1** | **Lista de orçamento** (o "carrinho"): o visitante junta vários produtos e pede orçamento de uma vez? | **Sim.** É o padrão de loja online que o cliente reconhece e dá pedidos mais completos à loja. Guardada no browser, sem conta; é enviada pelo formulário. |
| **Q2** | Favoritos separados da lista de orçamento? | **Não.** Uma só lista, para não confundir. |
| **Q3** | "Universo do sono" ou "Colchões"? | **"Colchões"** no menu: é o que as pessoas procuram e é melhor para SEO. "Universo do sono" pode ficar como título da página. |
| **Q4** | "Peças diversas" ou "Entrada e arrumação"? | **"Entrada e arrumação"**: diz o que lá está. "Diversas" não ajuda a encontrar nada. |
| **Q5** | Item "Promoções" no menu? | **Só quando há campanha ativa**, ligado no CMS. A spec tira as promoções da homepage, mas numa loja online as pessoas procuram-nas. |
| **Q6** | Mostrar marcas (por exemplo, Molaflex nos colchões)? | Filtro "Marca" nos colchões, se a loja trabalhar com várias. |
| **Q7** | Etiqueta "Em exposição na loja" nos produtos? | **Sim**, se a loja a conseguir manter atualizada. Dá um motivo para a visita. |
