# Esboço 01 — Cabeçalho, menus e rodapé

> Estado: **aprovado** (2026-11-02, D-012, opção B). Estrutura de [navegacao.md](../../navegacao.md) (D-011).
> Copy recolhido de galeriasimpacto.com (homepage, /contactos, /transporte-montagem) a 2026-11-02.

**Origem de cada texto**
- **[S]** copiado tal e qual do site atual
- **[A]** proposta já aprovada (D-011 / navegacao.md)
- **[P]** proposta nova, **por aprovar**
- **[S→P]** texto do site com revisão proposta (maiúsculas, AO90, gralhas). Por aprovar.

---

## 1. Cabeçalho — desktop

```
┌────────────────────────────────────────────────────────────────────────────────────────────┐
│ Orçamentos gratuitos · Transporte em viaturas próprias · Assistência Técnica ao cliente     │ Contacto 212 588 975 │
├────────────────────────────────────────────────────────────────────────────────────────────┤
│ [LOGO]  Produtos ▾  Por medida ▾  Inspiração  Projetos  A loja ▾   [🔍 Procurar móveis…]  ♡ Orçamento (0)  [ Marcar visita ] │
└────────────────────────────────────────────────────────────────────────────────────────────┘
```

| Elemento | Texto | Origem |
|---|---|---|
| Barra de topo (esquerda) | Orçamentos gratuitos · Transporte em viaturas próprias · Assistência Técnica ao cliente | [S] (ícones de serviço) |
| Barra de topo (direita) | Contacto · 212 588 975 | [S] (cabeçalho do site) |
| Menu | Produtos · Por medida · Inspiração · Projetos · A loja | [A] |
| Pesquisa (placeholder) | Procurar móveis… | [P]: o site não tem pesquisa |
| Lista de orçamento | Orçamento | [A] |
| Botão | Marcar visita | [A] |
| Removido | "Iniciar Sessão \| Registar" | [P]: proposta de remoção (P-19) |

### 1.1 Mega-menu "Produtos"

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│ Quartos             Colchões              Salas de estar     │ [FOTO roupeiro]   │
│  Camas               Colchões              Bases de TV       │ Roupeiros por     │
│  Mesas de cabeceira  Bases e estrados      Mesas de centro   │ Medida            │
│  Cómodas                                   Estantes          │ Também fazemos    │
│  Roupeiros →                                                 │ roupeiros e       │
│  Ver tudo            Ver tudo              Ver tudo          │ closets por medida│
│                                                              │ com ou sem portas │
│ Salas de jantar     Sofás                 Entrada e arrumação│ de correr.        │
│  Aparadores          Sofás de 3 e 2 lug.   Sapateiras        │ Conheça a nossa   │
│  Mesas de refeição   Sofás-cama            Consolas          │ oferta! →         │
│  Cadeiras            Chaiselongs e canto   Camiseiros        │                   │
│  Vitrines            Cadeirões, poltronas  Espelhos          │                   │
│  Ver tudo             e pufes              Bengaleiros e cab.│                   │
├──────────────────────────────────────────────────────────────────────────────────┤
│ ✓ Orçamentos gratuitos  ✓ Assistência Técnica ao cliente  ✓ Transporte em viaturas próprias  ✓ Promoções vantajosas │
└──────────────────────────────────────────────────────────────────────────────────┘
```

| Elemento | Texto | Origem |
|---|---|---|
| Categorias e subcategorias | como em navegacao.md §2 | [A] |
| "Ver tudo" | Ver tudo | [P] |
| Destaque: título | Roupeiros por Medida | [S] |
| Destaque: texto | Também fazemos roupeiros e closets por medida com ou sem portas de correr. | [S] |
| Destaque: link | Conheça a nossa oferta! | [S] |
| Faixa de serviços | Orçamentos gratuitos · Assistência Técnica ao cliente · Transporte em viaturas próprias · Promoções vantajosas | [S] |

### 1.2 Mega-menu "Por medida"

```
┌───────────────────────────────────────────────────────────────────────┐
│ [FOTO]                 [FOTO]                 [FOTO]                  │
│ Roupeiros por medida   Cozinhas por medida    Portas e chão           │
├───────────────────────────────────────────────────────────────────────┤
│ Orçamentos Grátis — Fornecemos orçamentos … à medida das soluções     │
│ dos nossos clientes.                         [ Solicite o seu orçamento ] │
└───────────────────────────────────────────────────────────────────────┘
```

| Elemento | Texto | Origem |
|---|---|---|
| 3 cartões | Roupeiros por medida · Cozinhas por medida · Portas e chão | [A] |
| Faixa: título | Orçamentos Grátis | [S] (/transporte-montagem) |
| Faixa: texto | Fornecemos orçamentos para todos os nossos produtos, incluíndo a respectiva entrega, montagem e assistência técnica, mas também orçamentos à medida das soluções dos nossos clientes. | [S] (tem gralhas: ver §4) |
| Botão | Solicite o seu orçamento | [S] |
| "Como funciona" | (removido do esboço até o cliente confirmar os 4 passos, P-11) | — |

### 1.3 Dropdown "A loja"
Sobre nós · Serviços · Perguntas frequentes · Contactos e horário: **[A]**

---

## 2. Cabeçalho e menu — mobile

```
┌──────────────────────────────┐      ┌──────────────────────────────┐
│ [LOGO]        🔍  📞  ♡  ☰  │      │ Menu                      ✕  │
└──────────────────────────────┘      ├──────────────────────────────┤
                                      │ Produtos                   › │
                                      │ Por medida                 › │
                                      │ Inspiração                   │
                                      │ Projetos                     │
                                      │ A loja                     › │
                                      ├──────────────────────────────┤
                                      │ Tem Dúvidas? Entre em        │
                                      │ contacto!                    │
                                      │ 212 588 975                  │
                                      │ (Custo de chamada para rede  │
                                      │  fixa nacional)              │
                                      │ [ Marcar visita ]            │
                                      └──────────────────────────────┘
```

| Elemento | Texto | Origem |
|---|---|---|
| Itens e níveis | como no desktop | [A] |
| Rodapé do menu | Tem Dúvidas ? Entre em contacto! · 212 588 975 · (Custo de chamada para rede fixa nacional) | [S] |
| Botão | Marcar visita | [A] |

---

## 3. Rodapé (fundo `noite`)

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ [LOGO negativo]                                                                          │
│ Marque a sua visita com um dos nossos especialistas para um atendimento mais             │
│ personalizado!                                                                           │
├───────────────┬───────────────┬──────────────────────┬──────────────┬────────────────────┤
│ Produtos      │ Por medida    │ Ajuda                │ A loja       │ Visite-nos         │
│ Quartos       │ Roupeiros…    │ Pedir orçamento      │ Sobre nós    │ Rua Cidade Lourenço│
│ Colchões      │ Cozinhas…     │ Entrega e montagem   │ Projetos     │ Marques, nº 9      │
│ Salas de estar│ Portas e chão │ Assistência técnica  │ Inspiração   │ Quinta de S. Nicolau│
│ Salas de jantar│              │ Perguntas frequentes │ Contactos    │ 2855-134 Corroios, │
│ Sofás         │               │                      │              │ Seixal             │
│ Entrada e arr.│               │                      │              │ GPS: 38.642084,    │
│               │               │                      │              │ -9.158079          │
│               │               │                      │              │ Como chegar →      │
├───────────────┴───────────────┴──────────────────────┴──────────────┴────────────────────┤
│ Horário de Funcionamento:                      │ Tem Dúvidas ? Entre em contacto!        │
│ Segunda feira a Sábado das 09h às 13h e das    │ 212 588 975 — Assistente Direção        │
│ 15h às 19h.                                    │  (Custo de chamada para rede fixa nac.) │
│ Domingos e Feriados encerrados.                │ 929 143 784 — Coordenação Loja e        │
│ Durante os meses de Julho e Agosto ao Sábado   │  Equipas de Distribuição (… rede móvel) │
│ encerramos as 13H                              │ 917 041 180 — Roupeiros por Medida ·    │
│ Para orçamentos de Roupeiros e/ou Cozinhas,    │  Colchões- Bases de Descanso ·          │
│ pedimos que chegue sempre com o mínimo de 1h   │  Mobiliário em Geral (… rede móvel)     │
│ de antecedência em relação aos horários de     │ 913 887 539 — Cozinhas- Portas - Chão   │
│ fecho!                                         │  (… rede móvel)                         │
│                                                │ WhatsApp · galeriasimpacto1@gmail.com   │
│                                                │ Instagram · Facebook                    │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ © All rights reserved to Galerias Impacto  ·  Termos e Condições - Política de Privacidade│
│ - Política de Cookies  ·  [Livro de Reclamações]                                          │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

| Elemento | Texto | Origem |
|---|---|---|
| Frase de abertura | Marque a sua visita com um dos nossos especialistas para um atendimento mais personalizado! | [S] |
| Títulos das colunas e links | Produtos · Por medida · Ajuda · A loja · Visite-nos | [A] |
| Morada, GPS, email | como no site | [S] |
| Como chegar | Como chegar | [A] (spec §1) |
| Horário (4 linhas) | como no site | [S] |
| Telefones e departamentos | como no site | [S] |
| Copyright | © All rights reserved to Galerias Impacto | [S] (está em inglês: ver §4) |
| Crédito "Powered by Páginas Amarelas" | removido | [P] |
| Links legais | Termos e Condições - Política de Privacidade - Política de Cookies | [S] |
| Livro de Reclamações | imagem oficial com ligação | [S] |
| Redes sociais | Instagram · Facebook | [S] (/contactos) |

---

## 4. Revisões propostas ao copy do site [S→P]

O texto do site tem maiúsculas a mais, gralhas e uma frase em inglês. **Opção A:** usar tal e qual. **Opção B:** aplicar só estas correções, sem mudar o sentido:

| Site atual | Revisão proposta |
|---|---|
| Assistência Técnica  ao cliente | Assistência técnica ao cliente |
| Roupeiros por Medida | Roupeiros por medida |
| Horário de Funcionamento: | Horário de funcionamento |
| Segunda feira a Sábado das 09h às 13h e das 15h às 19h. | Segunda a sábado, das 09h às 13h e das 15h às 19h. |
| Domingos e Feriados encerrados. | Domingos e feriados: encerrado. |
| Durante os meses de Julho e Agosto ao Sábado encerramos as 13H | Em julho e agosto, ao sábado, encerramos às 13h. |
| …pedimos que chegue sempre com o mínimo de 1h de antecedência em relação aos horários de fecho! | igual, com "roupeiros" e "cozinhas" em minúscula |
| Tem Dúvidas ? Entre em contacto! | Tem dúvidas? Entre em contacto! |
| Assistente Direção | Assistente de direção |
| Coordenação Loja e Equipas de Distribuição | Coordenação da loja e equipas de distribuição |
| Colchões- Bases de Descanso | Colchões e bases de descanso |
| Cozinhas- Portas - Chão | Cozinhas, portas e chão |
| incluíndo a respectiva | incluindo a respetiva (AO90) |
| © All rights reserved to Galerias Impacto | © 2026 Galerias Impacto. Todos os direitos reservados. |
| (Custo de chamada para rede fixa nacional) | igual |

---

## 5. Por confirmar
1. **Facebook:** o endereço é `facebook.com/galeriasimpacto` ou `facebook.com/galeriasimpactoo`?
2. **Departamento do 212 588 975:** no site aparece "Assistente Direção" e a spec diz "Geral / assistente de direção". Confirmar o rótulo.
