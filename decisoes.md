# Decisões — Site Galerias Impacto

Registo das decisões do projeto. As mais recentes ficam no topo e cada decisão tem um número fixo.
Para mudar uma decisão, acrescenta-se uma nova que a substitui ("Substitui D-00X"); as antigas não se apagam.

---

### D-088 · 2026-12-17 · Pedidos marcados como possível spam não vão para o Go Data (resolve P-56)
**Decisão do Celso:** quando um pedido do site chega marcado como possível spam (ligações no texto, `possivelSpam` de `api/contacto.js`), a lead **não** é criada no LT Go Data.
- O pedido nunca se perde: chega na mesma ao email da loja, com "[Possível spam] " no assunto (P-56), e, se for real, a loja responde dali.
- Também não recebe o email de confirmação (D-086) nem conta nos números do painel (D-087).
- **No n8n** (fluxo "[Site Galerias Impacto] Pedidos do site", ainda por fazer no rascunho): um IF "Lead para o Go Data?" entre "Contar o pedido" e "Lead no LT Go Data". Passo a passo em [n8n/email-confirmacao.md](n8n/email-confirmacao.md).

---

### D-087 · 2026-12-17 · Início do painel com números (esboço 50)
**Decisão do Celso:** "Tudo, como está" no [esboço 50](design/esbocos/50-painel-inicio-metricas.html), depois de pedir um início "menos pobre", com métricas e inspiração no 21st.
- **O que mostra:** escolha do período (7 dias, 30 dias, 12 meses); os três atalhos de antes; quatro cartões (Visitas ao site, Pedidos pelo site, Cliques para ligar ou WhatsApp, Catálogo completo); "Visitas e pedidos por dia" e "De onde vêm os pedidos"; "Produtos mais vistos"; "Por completar" (com "Ver", que abre a lista de produtos já filtrada) e "Últimas publicações". Sai a fila de números (já estão na barra lateral).
- **De onde vêm os números** (`api/admin/metricas.js`; cada fonte falha sozinha e o painel mostra o resto):
  - catálogo e "Por completar": do próprio conteúdo; "Últimas publicações": commits "Painel: …" no GitHub;
  - pedidos: o fluxo n8n dos pedidos grava na tabela "Galerias Impacto - Pedidos do site (contagens)" só o dia, a origem, o formulário e a marca de spam (sem dados pessoais); o fluxo "[Site Galerias Impacto] Métricas do painel" devolve-os ao painel com o mesmo token dos formulários (variável `WEBHOOK_METRICAS`). Os possíveis spam não contam. Começa a contar quando o fluxo dos pedidos for publicado;
  - visitas, cliques e páginas mais vistas: Plausible Stats API v2 (`PLAUSIBLE_API_KEY`), só depois do lançamento; até lá aparece "As visitas aparecem aqui depois do lançamento."
- **Ajuste ao esboço:** visitas e pedidos ficam em duas faixas na mesma caixa, com o mesmo eixo de datas, em vez da linha e das barras sobrepostas: têm ordens de grandeza muito diferentes e um gráfico com duas escalas engana.
- **Textos pequenos novos** (estados sem dados): "Depois do lançamento.", "Ainda sem dados.", "Não foi possível ler agora.", "Nenhum pedido neste período.", "Ainda sem visitas neste período.", "Ainda nada publicado pelo painel.", "Está tudo completo.", e os filtros "Sem características" e "Só com uma foto" na lista de produtos.

---

### D-086 · 2026-12-17 · Email de confirmação para quem faz um pedido no site (esboço 49, completa D-054 e D-055)
**Decisão do Celso:** "Aprovo tudo" no [esboço 49](design/esbocos/49-email-confirmacao.html). Quem pede pelo site (os quatro formulários) recebe um email automático, curto e sempre igual.
- **Textos novos aprovados:** assunto "Recebemos o seu pedido · Galerias Impacto"; "Olá [primeiro nome],"; "Se preferir, ligue-nos:"; rodapé "Recebeu este email porque fez um pedido em galeriasimpacto.com. Se não foi o próprio, pode ignorá-lo. Para nos responder, basta responder a este email." O resto vem da página "Pedido enviado" (D-024) e dos dados da loja.
- **Regras:** nunca repete a mensagem nem os produtos da pessoa (para ninguém usar o formulário para mandar texto a terceiros em nome da loja); não sai quando o pedido vem marcado como possível spam; sai depois da lead no Go Data e do email da loja; remetente "Galerias Impacto" com o Gmail da loja, por isso as respostas vão para a loja.
- **Onde:** no fluxo n8n "[Site Galerias Impacto] Pedidos do site"; o site não muda. Configuração dos nós, HTML e texto em [n8n/email-confirmacao.md](n8n/email-confirmacao.md). Por fazer no n8n: P-57.

---

### D-085 · 2026-12-17 · Domínio na WebHS; DNS na Vercel no lançamento (resolve P-05)
**Decisão do Celso** (com a captura do painel da WebHS):
- O domínio **galeriasimpacto.com** já está registado na **WebHS**, na conta da Galerias Impacto: ativo, vence a 09/08/2028, 18,45 € por ano por Referência Multibanco.
- Os nameservers ainda são os da PTisp (`ns5/ns6.mydnspt.net`, das Páginas Amarelas), que apontam para o Wix.
- No lançamento, os nameservers mudam na WebHS para os da **Vercel** (`ns1/ns2.vercel-dns.com`): a Vercel passa a gerir o DNS e o HTTPS, sem depender das Páginas Amarelas no dia. As Páginas Amarelas só desligam o Wix no fim, 48 h depois da troca.
- Passo a passo em [lancamento.md](lancamento.md).

---

### D-084 · 2026-12-17 · 301 das páginas de produto e de 6 páginas do site antigo (completa a lista de memory.md)
**Proposta da LT, ao preparar o lançamento (P-43):** o sitemap do site atual (Wix) tem 673 páginas de produto (`/product-page/…`) e 6 páginas que não estavam na lista dos 301; todas davam 404 no site novo e perdiam-se no Google.
- **6 páginas:** roupeiros personalizados e standarizados → Roupeiros por medida; cabeceiras → Camas; camas articuladas e bases para camas → Bases e estrados; artigos de descanso → Colchões.
- **673 produtos**, gerados por `scripts/redirecionar-produtos.mjs` (cópia do sitemap em `design/site-atual/produtos-sitemap.xml`): 291 vão para o mesmo produto no site novo (pelo nome, também com as palavras por outra ordem ou a referência do fornecedor); 376 vão para a categoria certa pelas palavras do nome (roupeiro, cozinha, porta, sofá, cadeira…); 6 sem pista vão para a pesquisa do site com o nome (ex.: "Viena Faia", que existe em quarto, sala e entrada).
- Os produtos que a loja tinha no Wix e não passaram para o site novo (D-022, D-030) não ganham página: o 301 leva à categoria, onde há produtos parecidos e "Pedir orçamento".

---

### D-083 · 2026-12-17 · Página 404 com foto de sala sob véu azul-noite (altera D-081)
**Decisão do Celso:** o fundo de grelha e brilho "não tem nada a ver com a marca das galerias"; escolheu "Foto com véu".
- Sai a grelha fina e o brilho quente da D-081. Entra uma foto de ambiente real (`inspiracao/sala-estar-milao.jpg`) a ocupar o ecrã todo, sob um véu azul-noite a 88%, como no bloco de pedido de orçamento (D-076).
- O cartão "Talvez procure" ganha um fundo azul-noite mais firme com desfoque, para a foto não competir com as ligações.
- O resto da D-081 mantém-se (textos, pesquisa, botões, grupos de ligações, resposta 404).

---

### D-082 · 2026-12-17 · Respostas do Celso a pendentes da loja (P-05, P-11, P-13, P-26, P-32, P-34, P-46)
**Decisão do Celso** (ao preparar a mensagem para a Ana):
- **Domínio (P-05):** o Celso trata diretamente com as Páginas Amarelas; sai da lista da Ana.
- **Processo por medida (P-11):** os 4 passos estão certos.
- **Facebook (P-13):** https://www.facebook.com/galeriasimpactoo. Entra no rodapé, ao lado do Instagram (ícone novo `facebook`), e nos dados estruturados (`sameAs`).
- **Marcas (P-26):** não se faz o filtro por marca nos colchões.
- **212 588 975 (P-32):** rótulo "Geral" (era "Assistente de direção").
- **Morada (P-34):** "Rua Cidade Lourenço Marques", sem "de", como já estava. O destino do "Como chegar" e do mapa continua com "de", que é como o Google conhece a rua.
- **Perguntas frequentes (P-46):** confirmadas as respostas sobre entregas a mais de 30 km e sobre não mostrar preços; faltam as formas de pagamento, os prazos de entrega e a garantia dos colchões.

---

### D-081 · 2026-12-17 · Página 404 mais completa (esboço 48, altera D-043)
**Decisão do Celso:** "algo mais completo", com a 404 da LT Marketing Digital como referência; "Aprovo tudo" no [esboço 48](design/esbocos/48-pagina-404.html).
- Ecrã azul-noite com grelha fina e brilho quente no canto; "404" grande só em contorno laranja (decorativo, escondido dos leitores de ecrã).
- À esquerda: título e frase da D-043, campo de pesquisa, "Pedir orçamento" (laranja) e "Voltar ao início" (proposta aprovada, substitui "Contactos").
- À direita, cartão "Talvez procure" (proposta aprovada) com as ligações de `navegacao.ts` em três grupos: Produtos (6 divisões), Por medida (3) e A loja (Inspiração, Projetos, Perguntas frequentes, Contactos e horário). Sai a faixa "Descobrir por divisão".
- O endereço continua igual e a resposta continua a ser 404 (sem reencaminhar para /404), para o Google tirar a página dos resultados.

---

### D-080 · 2026-12-17 · Blog redesenhado: filtros, destaque, casas em mosaico e artigo com coluna lateral (esboço 47, altera D-061)
**Decisão do Celso:** "Aprovo tudo" no [esboço 47](design/esbocos/47-blog-novo.html), feito a partir das referências do 21st.dev reunidas no [esboço 46](design/esbocos/46-referencias-blog.html). Textos novos aprovados: "Todos", "N min de leitura" e "Neste artigo".
- **Lista (/blog):** botões de filtro "Todos / Ideias / Casas de clientes" (só aparecem quando a página tem os dois tipos); artigo em destaque num cartão com moldura e sombra; as casas de clientes passam a mosaico com o título sobre a foto; cartões com tempo de leitura sobre a foto, etiqueta do tema, data com ícone e "Ler artigo".
- **Artigo:** etiqueta, data e tempo de leitura por cima do título; no computador (≥1100 px), uma coluna lateral fixa com o índice "Neste artigo" (só com 2 ou mais subtítulos, marca a parte em leitura), o cartão "Quer ver estas ideias ao vivo?" e os outros artigos em lista com miniatura. A secção "Outros artigos" do fim sai; a faixa final com o botão laranja fica.
- **Tempo de leitura:** contado pelas palavras do artigo, 200 por minuto, mínimo 1.
- As etiquetas e os botões de filtro em pílula são exceção aos cantos retos, como em D-077. A barra de leitura já existia no cabeçalho (D-028), por isso não se duplicou.

---

### D-079 · 2026-12-17 · Mapa do Google carrega sozinho para quem aceitou os cookies (altera a regra do mapa só ao clicar)
**Decisão do Celso:** quem já carregou em "Aceitar" na barra de cookies (D-067) vê o mapa do "Visite-nos" logo ao abrir a página, e também no momento em que aceita; quem recusou ou ainda não escolheu continua a ver "Mostrar mapa". Sem Meta Pixel não há barra, por isso o mapa fica só com o botão. Política de Cookies atualizada com os textos propostos e aprovados (tabela e secção "Mapa do Google").

---

### D-078 · 2026-12-17 · Pesquisa: produtos ordenados por relevância (altera D-037)
**Decisão do Celso:** ao pesquisar "cama" apareciam primeiro sofás-cama, porque os resultados seguiam a ordem do catálogo. Nas sugestões do cabeçalho e na página /pesquisa os produtos passam a vir por relevância: primeiro os da subcategoria igual à pesquisa (cama → Camas), depois os que têm o nome a começar pela palavra, depois os que a têm inteira no nome e por fim os restantes (ex.: sofás-cama). Dentro de cada nível mantém-se a ordem do catálogo. Quais produtos aparecem não muda.

---

### D-077 · 2026-12-17 · Cartão do formulário de orçamento: campos com ícone e rótulo que sobe, etiquetas em pílula (esboço 45c, versão X; altera D-076)
**Decisão do Celso:** "este form podia ficar mais bonito"; referências do 21st.dev ([esboço 45b](design/esbocos/45b-referencias-21st.html)) combinadas no [esboço 45c](design/esbocos/45c-formulario-combinado.html), versão X escolhida. Textos iguais.
- **Campos:** caixa com sombra leve e cantos de 6 px, ícone à esquerda (pessoa, telefone, envelope, balão) e o nome do campo dentro; ao escrever, o nome sobe e encolhe, fica laranja-escuro com o ícone e aparece o exemplo.
- **"O que procura?":** etiquetas em pílula numa caixa cinza-clara; a escolhida fica pêssego com um visto que entra a deslizar. As pílulas são uma exceção aos cantos retos, como o botão do WhatsApp.
- **Nota final** "Orçamento gratuito e sem compromisso." separada por uma linha fina.

---

### D-076 · 2026-12-17 · Secção "Solicite o seu orçamento" redesenhada (esboço 44, altera D-028)
**Decisão do Celso:** "isto pode ficar mais bonito?"; ideias procuradas no 21st.dev e aprovadas no [esboço 44](design/esbocos/44-pedido-orcamento.html). Os textos não mudam.
- **Foto por trás:** cozinha comprida (`cozinhas/inspiracao-1.jpg`, que não aparece em mais nenhum sítio da página inicial) com camada azul-noite, mais escura do lado do texto no computador e por igual no telemóvel.
- **Coluna da esquerda:** os ✓ passam aos ícones da faixa de serviços no círculo pêssego (D-071); "Prefere ligar?" fica num bloco próprio com ícone, todo clicável. Sai o traço laranja que tinha escapado à D-069.
- **"O que procura?":** a lista que abre passa a etiquetas (botões de opção do mesmo campo `procura`, as mesmas 10 opções); nenhuma vem marcada e o campo continua opcional.
- **Formulário:** contorno de 1 px, laranja-escuro com halo pêssego no campo ativo, mais espaço, sombra suave, botão a toda a largura e a nota com um visto verde.

---

### D-075 · 2026-12-17 · Foto que se abre: sala de jantar em vez dos ripados (altera D-074)
**Decisão do Celso:** "parece cortada" e "tem de ser uma foto que não seja repetida" (a dos ripados também roda no herói). Passa a ser a sala de jantar com mesa branca, vitrine e aparador ripado (`produtos/salas-de-jantar/sala-de-jantar-pe-de-metal.jpg`), que não aparece em mais nenhum sítio da página inicial.

---

### D-074 · 2026-12-17 · Página inicial: divisões com número de produtos, foto que se abre ao descer e testemunhos em colunas (esboço 43)
**Decisão do Celso:** ideias procuradas no 21st.dev e aprovadas no [esboço 43](design/esbocos/43-efeitos-e-seccoes.html). Só a estrutura e o movimento vêm de lá; cores, letra, cantos e textos são os do site.
- **Descobrir por divisão:** por baixo do nome, o número de produtos da categoria (contado a partir de `produtos.json`, texto proposto "N produtos"); roupeiros e cozinhas mantêm a etiqueta "Por medida". Com rato, no computador: a foto aproxima-se devagar e sobe "Ver produtos →" ("Ver soluções →" nos de medida), textos propostos e aprovados. Sai a barra laranja que crescia na base.
- **Foto que se abre ao descer** (`FotoQueAbre.astro`), entre "Soluções por medida" e "Inspiração": foto dos ripados, sem texto. Só CSS (animação ligada ao scroll); sem suporte no browser ou com "reduzir movimento" aparece inteira e parada.
- **Testemunhos:** o carrossel dá lugar a três colunas (duas no tablet, uma no telemóvel), com a do meio mais abaixo, aspa laranja e a inicial num círculo pêssego. Mostram-se 6; "Ver mais testemunhos →" (proposto e aprovado) abre os restantes. Muda em todas as páginas que usam o bloco (início, Sobre nós, Serviços, Projetos). Altera o carrossel da D-021.

---

### D-073 · 2026-12-16 · "Visite-nos!" sem a foto da carrinha (altera D-020)
**Decisão do Celso:** "não gosto disto, tens de tirar a carrinha daqui". O bloco "Visite-nos!" fica só com a foto da fachada e a legenda "A nossa loja em Corroios", a ocupar a coluna toda. Muda em todas as páginas que usam o bloco.

---

### D-072 · 2026-12-16 · Ficha do Google da loja e GPS corrigido
**Decisão do Celso:** enviou o link da ficha do Google (https://maps.app.goo.gl/etwDr86WfSEpm5Kz5) e escolheu usar as coordenadas da ficha no texto visível.
- **Ficha:** `https://maps.google.com/?cid=17077925761342185118`, em `loja.fichaGoogle`; entra nos dados estruturados como `hasMap` e `sameAs`.
- **GPS:** passa a 38.641995, -9.158027 (marcador da ficha) no rodapé, no "Visite-nos" e nos dados estruturados. As coordenadas do site atual ficavam ~45 m ao lado. Atualiza a spec §7.3.
- O P-34 fica só com o nome exato da rua.

---

### D-071 · 2026-12-16 · Faixa de serviços: ícones redesenhados num círculo pêssego (esboço 42)
**Decisão do Celso:** "estes ícones também estão feios" (faixa de serviços da página inicial). No [esboço 42](design/esbocos/42-icones-servicos.html): versão B.
- **Ícones novos** de orçamento (prancheta), entrega (carrinha), montagem (chave inglesa) e assistência (escudo com visto), mais simples e de cantos arredondados. Mudam em todo o site (cabeçalho, página de serviços, página de produto), porque vêm todos do `Icone.astro`.
- **Na faixa de serviços:** cada ícone fica num círculo `laranja-suave` de 64 px, com traço de 1,5 em `laranja-texto`. Os textos não mudam.

---

### D-070 · 2026-12-16 · Cabeçalho: pesquisa em linha, orçamento só com ícone e destaque laranja (esboço 41)
**Decisão do Celso:** "isto pode ficar mais elegante" (pesquisa, Orçamento e Marcar visita). No [esboço 41](design/esbocos/41-acoes-do-cabecalho.html): versão C, "tirar a palavra orçamento", ícones laranja e destaque "ao passar o rato".
- **Pesquisa:** sem a caixa branca; só a lupa, o texto e uma linha fina por baixo, que fica laranja ao passar o rato ou ao escrever.
- **Orçamento:** só o ícone com o número de produtos; o nome fica para os leitores de ecrã.
- **Ícones** de pesquisa, telefone e orçamento sempre em laranja (no telemóvel também; o menu fica branco).
- **Ao passar o rato:** o ícone do orçamento e o "Marcar visita" (texto e contorno) ficam laranja, sem fundo. O botão usa a letra 500 da D-069.
- **Sobretítulos a laranja** ("esta frase pode ficar laranja"; altera a cor da D-069): `laranja` sobre fotos e fundos escuros, `laranja-texto` sobre fundos claros. Continuam sem traço e sem maiúsculas.
- **Pesquisa sem o retângulo de foco:** ao clicar, a linha de baixo fica laranja e com 2 px.

---

### D-069 · 2026-12-16 · Botões e sobretítulos mais elegantes (esboço 40; altera D-017 e o manual de marca)
**Decisão do Celso:** "não gosto destes traços e botões, não são nada elegantes". No [esboço 40](design/esbocos/40-botoes-e-sobretitulos.html), depois de três rondas: estilo B ("editorial") com os cantos da versão G ("cantos suaves"), em todo o site.
- **Sobretítulos** (por cima dos títulos dos heróis e das secções): sem o traço laranja e sem maiúsculas; letra normal 500 de 15 px (`--sobretitulo-frase`), em `sobre-noite` sobre fundo escuro e `tinta-suave` sobre fundo claro. Saem também a barra laranja por cima dos títulos de secção (D-017), dos títulos dos artigos do blog e dos blocos de Contactos, Projetos e Sobre nós. As etiquetas ("Novidade"), as datas e as fichas continuam pequenas e em maiúsculas (`--sobretitulo`).
- **Botões:** cantos de 6 px (`--raio-botao`), letra 500 de 16 px, 48 px de altura (52 px nos grandes), contorno de 1 px (semitransparente sobre fotos) e seta → nas ligações (não nos botões de formulário nem nos que já têm ícone). O botão principal continua laranja com texto azul-noite, um por ecrã.
- **Muda o manual de marca:** os botões deixam de ter cantos retos (o resto continua com `raio-0`) e o sobretítulo deixa de ser em maiúsculas.

---

### D-068 · 2026-12-16 · Painel: IndexNow a cada publicação (completa D-067)
**Decisão do Celso:** juntar o Bing e o IndexNow ao lançamento (P-43) e construir já o IndexNow no painel. O ChatGPT pesquisa sobretudo no índice do Bing; o IndexNow avisa o Bing (e Yandex, Seznam, Naver) das páginas mudadas sem esperar que as visite.
- Depois de cada "Publicar", `api/admin/publicar.js` compara o conteúdo antigo com o novo e avisa `api.indexnow.org` só das páginas que mudaram: produto (e a sua categoria e subcategoria), artigo publicado (e `/blog`), `/projetos`, a página inicial (testemunhos, topo, aviso), `/contactos` (horário), `/sobre` e `/perguntas-frequentes`. Rascunhos não contam.
- A chave está em `api/admin/_indexnow.js` e no ficheiro `public/<chave>.txt`, onde o IndexNow a confirma (o `check` verifica que batem certo). Não é secreta.
- Só avisa quando esse ficheiro responde em www.galeriasimpacto.com, ou seja, depois do lançamento; antes disso não faz nada. Se o aviso falhar, a publicação fica feita na mesma; o resultado fica nos registos da função na Vercel.
- Sem texto novo no painel: a loja não vê diferença.

---

### D-067 · 2026-12-16 · Meta Pixel com barra de cookies, SEO e IA (esboço 39; altera a D-038)
**Decisão do Celso:** o site precisa de pixel, SEO e IA. Aprovado o [esboço 39](design/esbocos/39-pixel-seo-ia.html): a barra "Aprovo", os eventos "Aprovo", o horário "Escrito à parte" e "Aprovo todos" os textos; o texto da barra passou à versão curta ("é só aceitar os cookies, podes ver exemplos noutros sites").
- **Meta Pixel** só depois de "Aceitar" numa **barra de cookies** no fundo do ecrã: "Este site usa cookies para melhorar a sua experiência. Política de Cookies", com "Recusar" e "Aceitar" iguais (azuis, sem laranja). A escolha fica 6 meses; "Preferências de cookies" no rodapé volta a abri-la. Substitui o "sem barra de cookies" da D-038.
- Pixel e barra só existem com `PUBLIC_META_PIXEL_ID` na Vercel (`src/components/BarraCookies.astro`). Eventos: PageView; Lead em `/orcamento/enviado` (todos os formulários acabam lá); Contact nos cliques no WhatsApp e nos telefones; FindLocation em "Como chegar". Os mesmos cliques contam na Plausible (Telefone, WhatsApp, Como chegar).
- **Política de Cookies e Privacidade:** linha do Meta Pixel na tabela, secção "Publicidade (Meta)", "Preferências de cookies" em "Como gerir" e a Meta em "Transmissão de Dados".
- **IA e motores:** `/llms.txt` (resumo do site, da loja e das páginas, feito na construção a partir dos dados) e `/robots.txt` (tudo aberto menos `/admin`, `/api/` e `/pesquisa`; aponta para o sitemap).
- **Google:** dados da loja (FurnitureStore) na página inicial e nos Contactos, a partir de `loja.ts`, com o horário escrito à parte em `loja.horario.estruturado` (se a loja mudar o horário no painel, a LT muda este); migalhas (BreadcrumbList) em todas as páginas com "Início › …", lidas do HTML final por `scripts/migalhas-google.mjs`.
- **Imagem de partilha** em todas as páginas: a do produto, da categoria, da página por medida ou do artigo; nas outras, a cozinha do herói (1200×630).
- **Lighthouse** (telemóvel): acessibilidade, boas práticas e SEO a 97–100 nas 5 páginas medidas. Corrigido o salto do herói da página inicial (CLS 0,14 → 0,01) com a Poppins pré-carregada e uma letra de reserva com as mesmas medidas. Os avisos de contraste na barra de topo são falsos (o texto está sobre a foto escura).

---

### D-066 · 2026-12-16 · Painel: perguntas frequentes, aviso no topo e texto "Sobre nós" (esboço 38; altera D-058)
**Decisão do Celso:** "Textos do site" só tinha o topo da página inicial e o horário. Escolhidos mais três textos e aprovado o [esboço 38](design/esbocos/38-mais-textos-no-painel.html) ("Aprovo" nos três e "Aprovo todos" os textos).
- **Aviso no topo do site:** uma frase numa faixa laranja-clara por cima do menu, em todas as páginas, com ligação opcional a uma página do site (escolhida de uma lista) e data opcional para desligar sozinho. O visitante fecha-o no ✕ e não o volta a ver nessa visita. Desligado por omissão. Dados em `src/conteudo/textos.json` (`aviso`).
- **Sobre nós:** a loja muda o título e o texto (até 4 parágrafos) do bloco de apresentação; o resto da página fica igual. `textos.json` (`sobre`), com o texto do site atual.
- **Perguntas frequentes:** passam para `src/conteudo/perguntas.json`. Os 3 temas ficam fixos; em cada tema a loja muda, junta, ordena e retira perguntas (até 20), com até 3 ligações escolhidas de uma lista de páginas do site. As 3 respostas feitas da morada e do horário ("Onde fica a loja?", "Qual é o horário?", "Preciso de marcar a visita?") ficam automáticas e não se escrevem no painel.
- Tudo no ecrã "Textos do site", com o mesmo "Publicar". As funções do painel só aceitam ligações para páginas do próprio site.

---

### D-065 · 2026-12-16 · Painel: recuperar a palavra-passe por email (esboço 37; completa D-059 e D-064)
**Decisão do Celso:** "Esqueceu-se da palavra-passe? Fale com a LT." não faz sentido. Aprovado o [esboço 37](design/esbocos/37-recuperar-palavra-passe.html) ("Aprovo, faz" e "Aprovo todos" os textos).
- No ecrã de entrada, "Esqueceu-se da palavra-passe?" pede o email e envia uma ligação para escolher outra. A resposta é sempre a mesma, haja ou não conta; no máximo 3 pedidos por hora para cada email.
- A ligação (`/admin#recuperar=…`) vale 30 minutos e só serve uma vez: leva uma marca da palavra-passe atual e deixa de valer quando ela muda. A nova fica em `painel/contas.enc`, como a mudada no painel (D-059); as outras sessões terminam e a pessoa entra logo.
- Função `api/admin/recuperar.js`; o email sai pelo fluxo n8n "[Site Galerias Impacto] Recuperar palavra-passe do painel" (webhook com o mesmo `X-Galerias-Token` dos formulários; variável `WEBHOOK_RECUPERAR` na Vercel), do Gmail da loja pela credencial SMTP da D-055.
- Resolve também uma falha: quem tinha mudado a palavra-passe no painel não podia receber outra da LT só pela variável da Vercel.

---

### D-064 · 2026-12-16 · Painel redesenhado (esboço 36; substitui o desenho do painel da D-057)
**Decisão do Celso:** o painel antigo (escuro e sem marca) não servia. Aprovado o [esboço 36](design/esbocos/36-painel-redesenho.html) com as respostas "Entra o Início", "Sim, com arrastar" e "Aprovo todos" (os textos).
- **Sempre claro**, com a marca: barra lateral azul-noite com o logótipo, as secções (Início, Produtos, Projetos realizados, Testemunhos, Artigos do blog, Textos do site) com contagens e um ponto laranja onde há alterações; no fundo, "Ver o site", o email, "Palavra-passe" e "Sair". No telemóvel a barra passa a separadores em cima.
- **Entrada:** foto da cozinha do herói à esquerda, formulário à direita ("Entrar no painel", mostrar/esconder a palavra-passe, "Esqueceu-se da palavra-passe? Fale com a LT.").
- **Barra de cima** com o estado ("✓ Tudo publicado" ou "Alterações por publicar: …"), "Descartar" e "Publicar", o único botão laranja. Erros de publicação em lista, cada um com ligação ao produto ou artigo.
- **Início:** saudação, três atalhos (juntar produto, escrever artigo, mudar o horário) e os números do site com a data da última publicação.
- **Listas e editores em ecrã próprio:** produtos em lista com filtros por categoria e pesquisa; editor com cartões (Nome e categoria, Fotos, Características, No site, Retirar do site) e "Como aparece no site" ao lado. Artigos em cartões; editor com pré-visualização ao lado.
- **Arrastar e largar:** para ordenar fotos e projetos e para juntar fotos do computador.

---

### D-063 · 2026-12-16 · Blog: artigos "Casa de cliente" (esboço 35; completa D-062)
**Decisão do Celso:** aprovado o [esboço 35](design/esbocos/35-blog-referencias.html), com ideias de blogs de mobiliário (Castlery, Finnish Design Shop, MOHD).
- **Dois tipos de artigo:** "Ideias" (o de sempre) e "Casa de cliente". Cada artigo mostra uma etiqueta discreta com o tipo, que não funciona como filtro (continua sem categorias, D-061).
- **Casa de cliente:** ficha do projeto (O que fizemos / Onde / Prazo; os campos vazios não aparecem), texto com "O pedido" e "A solução" (vem preenchido no painel), até 3 fotos das fotos de Projetos e o testemunho do cliente em destaque. A foto e o testemunho têm de ser do mesmo cliente, com autorização.
- **Lista:** faixa cinzenta "Casas dos nossos clientes" / "Feito por nós, em casa de quem confia em nós" com até 3 artigos deste tipo (no telemóvel, carrossel com o dedo). Só aparece quando há pelo menos 1.
- **Bloco "Ambiente"** (foto com pontos clicáveis sobre as peças, ideia da MOHD): fica para depois do lançamento (P-54).
- Textos novos aprovados: os títulos da faixa, "Projetos reais montados pela nossa equipa, contados por quem lá vive.", os da ficha e "Clique nos pontos para ver cada peça" / "Toque…" (este último para o bloco Ambiente).

---

### D-062 · 2026-12-16 · Blog redesenhado: artigo em destaque (esboço 34; altera o desenho da D-061)
**Decisão do Celso:** aprovado o [esboço 34](design/esbocos/34-blog-redesenho.html). O desenho do esboço 33 estava feio (um cartão pequeno perdido na página).
- **Lista:** topo azul-noite mais baixo com "Blog" em sobretítulo; o artigo mais recente em destaque a toda a largura (foto 4:3 à esquerda, data, título grande, resumo, "Ler artigo" sublinhado a laranja); "Mais artigos" em grelha de 3, só com mais de um artigo. Nas páginas 2 e seguintes, só a grelha.
- **Artigo:** cabeçalho azul-noite (data, título, resumo como entrada) com a foto de capa a subir por cima; subtítulos com o traço laranja, listas com marcas laranja; produtos numa faixa cinzenta; "Quer ver estas ideias ao vivo?" em faixa azul-noite com o único botão laranja.
- Textos do esboço 33; novo só "Mais artigos" (aprovado com o esboço).

---

### D-061 · 2026-12-16 · Blog: esboço 33 aprovado (completa D-060)
**Decisão do Celso:** aprovado o [esboço 33](design/esbocos/33-blog.html) com os textos propostos.
- "Blog" no menu entre "Projetos" e "A loja"; no rodapé, coluna "A loja", a seguir a "Inspiração".
- Sem categorias de artigos no lançamento (acrescentam-se quando houver mais de ~10 artigos).
- "Produtos deste artigo" no fim do artigo: opcional, até 4, escolhidos no painel.
- Sem artigos na homepage por agora.
- No lançamento há 1 artigo, escrito pela cliente no painel.
- **Na construção (LT):** enquanto não houver artigos publicados, não se gera `/blog` e o item "Blog" não aparece no menu nem no rodapé, para o site nunca mostrar um blog vazio. O texto dos artigos é um Markdown reduzido (subtítulo, negrito, lista, ligação, foto), com o HTML sempre escapado; os produtos retirados do catálogo deixam de aparecer no artigo.

---

### D-060 · 2026-12-16 · O site tem blog (substitui D-056)
**Decisão do Celso:** afinal o site tem blog, pronto no lançamento.
- **Menu:** item "Blog" próprio no menu principal (acrescenta à navegação da D-011).
- **Autoria:** a cliente escreve e publica os artigos no painel (`/admin`), num ecrã "Artigos", gravados em `src/conteudo/artigos.json`, como os produtos (D-057).
- **Falta:** esboço da lista de artigos, da página de artigo e do ecrã do painel (P-53). O site atual não tem blog, por isso a copy destas páginas é toda proposta; `/artigos-descanso` continua sem 301 (D-056).

---

### D-059 · 2026-12-15 · Painel: cada pessoa muda a própria palavra-passe
**Decisão do Celso:** no painel, cada pessoa pode mudar a sua palavra-passe ("Palavra-passe", no topo). Criar e retirar contas continua com a LT (`npm run criar-utilizador` e a variável `ADMIN_UTILIZADORES` na Vercel).
- A palavra-passe nova fica em `painel/contas.enc`, no repositório, **cifrada** (AES-256-GCM com o `ADMIN_SEGREDO`), porque o repositório é público; só guarda o hash. Uma conta retirada da variável deixa de entrar, mesmo que esteja no ficheiro.
- Ao mudar a palavra-passe, as sessões abertas noutros computadores terminam.
- As mensagens dos commits do painel deixam de ter o email de quem publicou (repositório público).

---

### D-058 · 2026-12-15 · Painel: ajustes à D-057
**Decisão do Celso:** o topo das páginas de categoria não fica editável. Não tem frase, só o nome da categoria, que vem do menu e fica com a LT. No painel, a cliente edita o topo da homepage (sobretítulo, título, frase) e o horário.
- **Publicar:** um só botão no topo junta todas as alterações num commit (uma reconstrução do site), em vez de um botão por produto como no esboço 32.
- **Ordem:** muda-se com botões (subir/descer, ◀ ▶), não arrastando.
- **Categoria de um produto:** fixa depois de ter fotos (as fotos ficam na pasta da categoria); para mudar, cria-se o produto de novo.

---

### D-057 · 2026-12-15 · Backoffice próprio em vez do Sanity (esboço 32; substitui D-045)
**Decisão do Celso:** aprovado o [esboço 32](design/esbocos/32-backoffice-proprio.html). O painel da cliente é nosso, para não depender de mais um serviço externo; comparado com o Sanity, o WordPress e o Wix.
- **Como funciona:** `/admin` no próprio site; ao "Publicar", uma função da Vercel grava no GitHub e a Vercel reconstrói o site (~1,5 min). Sem base de dados: produtos, projetos, testemunhos e textos passam para ficheiros de dados no projeto. O histórico do git permite desfazer qualquer alteração.
- **Entrada:** email e palavra-passe, uma conta por pessoa (1 da loja + 1 da LT), palavras-passe cifradas nas variáveis da Vercel, bloqueio de 15 min após 5 tentativas, sessão de 7 dias.
- **A cliente gere:** produtos (nome, categoria, subcategoria, fotos, características, "Novidade", ordem, retirar), projetos (foto, tipo, ordem), testemunhos, e os textos do topo da homepage e das páginas de categoria e o horário da loja. Categorias, menu e restantes textos ficam com a LT.
- **Fotos:** reduzidas a 1600 px no browser antes do envio. O recorte (D-053) não corre na Vercel: a foto nova entra com fundo branco e o recorte faz-se depois (`npm run recortar`).
- **Segurança:** chave do GitHub só na Vercel, com escrita apenas neste repositório; o painel só grava nos ficheiros de conteúdo e nas pastas de fotos e valida cada campo.
- **Sai o Sanity:** esquemas, scripts, pacotes e a ligação no `astro.config.mjs`.

---

### D-056 · 2026-12-15 · Sem blog (resolve P-38)
**Decisão do Celso:** o site não tem blog. O site atual também não tem (o sitemap não tem artigos e `/blog` dá 404); a página `/artigos-descanso` é uma categoria de colchões vazia da loja Wix, não um blog, e fica sem 301 (no lançamento dá 404).

---

### D-055 · 2026-12-15 · O alerta dos pedidos sai do Gmail da Galerias (altera D-054)
**Decisão do Celso:** o email de alerta deixa de sair do Gmail da LT (OAuth, que caiu no primeiro teste e expira se a app OAuth estiver em modo Testing). Passa a sair de **galeriasimpacto1@gmail.com para ela própria**, pelo nó Send Email (SMTP, `smtp.gmail.com`, palavra-passe de aplicação da Google). Assim não depende da conta da LT e os dados dos clientes da loja não ficam na caixa da LT.
- No fluxo n8n, a lead é criada no Go Data **antes** do email: se o email falhar, o pedido fica no CRM e o site mostra o aviso com o telefone.

---

### D-054 · 2026-12-15 · Pedidos do site: LT Go Data + email da loja, pelo n8n (esboço 31; resolve P-42)
**Decisão do Celso:** os formulários do site vão para o CRM e a loja recebe um email de alerta. O CRM é o **LT Go Data** (projeto da Galerias), não a LT Equipa. A **Patrícia** (agente de WhatsApp) é só para os anúncios e não escreve a quem pede pelo site.
- **Caminho:** formulário → `api/contacto.js` (função da Vercel, modelo do site Compasso: bilhete assinado com 3 s mínimos, campo isco, origem permitida, limite de 5 envios por IP em 10 min) → fluxo n8n "[Site Galerias Impacto] Pedidos do site" (cabeçalho `X-Galerias-Token`) → email para galeriasimpacto1@gmail.com (Gmail da LT, "Responder" vai para a pessoa) + lead no Go Data (`leads-webhook`, origem "Site", campanha "Site · formulário", produto quando se sabe).
- **Sem `form_answers` no Go Data:** é por elas que a Patrícia apanha as leads novas; o pedido completo vai no email.
- **Os quatro formulários** (orçamento, pedido de orçamento, contactos, landings por medida) usam `src/scripts/formularios.ts` e `data-enviar` (página de sucesso). Saíram os atributos da Netlify. Se o envio falhar, aparece "Não foi possível enviar o pedido. Tente outra vez ou ligue-nos para o <telefone>." [A] (`ErroEnvio.astro`).
- **Variáveis na Vercel da Galerias:** `WEBHOOK_CONTACTO`, `SEGREDO_CONTACTO`, `TOKEN_WEBHOOK_CONTACTO`. A chave do Go Data e o email ficam só no n8n.

---

### D-053 · 2026-12-15 · Fundo índigo suave nas fotos de fundo branco (esboço 29)
**Decisão:** aprovado o [esboço 29](design/esbocos/29-fundo-das-fotos.html), opção B, a pedido do Celso ("colchões e almofadas ficam perdidos naquele branco").
- **Fotos de fundo branco** (moldura de 3 px ≥ 85% branca): o produto é recortado (rembg, modelo `isnet-general-use`) e mostrado sobre `--indigo-suave` nos cartões, na galeria da página de produto, nos relacionados e na pesquisa. As fotos de ambiente ficam como estão; o ecrã inteiro, o JSON-LD, a miniatura do orçamento e as sugestões da pesquisa usam a foto original.
- **Ficheiros:** `src/assets/recortes/<sha1 da foto, 16 car.>.webp` (1600 px, WEBP 88; 308 recortes, 39 MB). A chave é a própria foto: vale para a lista local e para o Sanity e, se a foto mudar, o recorte antigo deixa de ser usado e a foto aparece com o fundo branco até se correr `npm run recortar`.
- **Excluídas (21), ficam com fundo branco:** folhas de catálogo com cenário e várias peças, e recortes com partes transparentes (colchões Eternity, almofadas Brasilia e Allerban Kids, os três protetores, dois aparadores brancos, Base Wood 25 Sapateira, sofá Luna de canto). Lista em `scripts/recortar-fotos.py`.
- **Medida ideal das fotos novas:** 1600 × 1200 px (4:3, deitada), com o produto inteiro e centrado; pedida à cliente em `pedidos-fotos-produtos.md`.
- **Ambiente:** o rembg corre no Python do computador; o numpy fica na 2.2 (a 2.3+ é bloqueada pelo Controlo Inteligente de Aplicações do Windows). A Vercel não corre o script: os recortes vão no git.

---

### D-052 · 2026-12-15 · Alojamento na conta Vercel da Galerias Impacto
**Decisão:** o site passa para a conta Vercel da Galerias Impacto (criada pelo Celso), plano **Hobby**, por transferência do projeto atual. Substitui a conta da D-027; a Vercel e o `vercel.json` mantêm-se.
- **Repositório público** (`celsofpereira/galerias-impacto-site`, desde 2026-12-15): no Hobby, um repositório privado só publica commits do dono da conta, e os commits são do Celso. Verificado antes de abrir: sem segredos no histórico (só o `.env.example`). Ficam visíveis os documentos internos, os esboços, o manual de marca e o email dos commits; aceite pelo Celso.
- **A ter em conta:** o plano Hobby é para uso não comercial. Se a Vercel o exigir, passa a Pro (20 $ por mês e por membro que publica) e o repositório pode voltar a privado.
- **Segredos:** continuam fora do git (`.env`); as variáveis de ambiente vão com o projeto na transferência.

---

### D-051 · 2026-12-15 · Projetos de Portas e chão por tipo
**Decisão:** pedido do Celso ("ainda está tudo misturado"). Em /portas-e-chao, "Projetos realizados" ganha os filtros Todos (11) · Portas (7) · Ripados (4), com os nomes dos grupos do catálogo da página e o mesmo comportamento da D-049. Com 12 por omissão, as 11 aparecem todas. Não há montagens de pavimentos ou escadas, por isso esse tipo não entra.

---

### D-050 · 2026-12-15 · Fotos 13 e 15 dos projetos
**Decisão:** pedido do Celso ("não são roupeiros e está repetido"). As fotos 13 e 15 eram a mesma obra, um móvel à volta da porta da varanda (fechado e aberto). Fica só a 15, que mostra o interior, em Móveis por medida; sai dos roupeiros. A 13 sai do site. Completa a D-049: os roupeiros passam a 45 (Portas de abrir 12) e /projetos a 87.

---

### D-049 · 2026-12-15 · Projetos dos roupeiros por tipo (esboço 30)
**Decisão:** aprovado o [esboço 30](design/esbocos/30-projetos-roupeiros-por-tipo.html), a pedido do Celso.
- **/roupeiros-por-medida:** "Projetos realizados" ganha filtros com os nomes dos separadores da Inspiração: Todos (47) · Portas de correr (25) · Portas de abrir (14) · Closets (8). "Todos" mostra 12 e "Ver mais projetos"; cada tipo mostra-se inteiro; o ecrã inteiro só percorre o filtro e mostra o tipo como legenda. Os closets incluem os interiores sem portas. "Estrutura à vista" não entra (não há montagens da loja desse tipo).
- **Tipos em `src/data/medida.ts`** (`tiposProjetos`, pelo número do ficheiro); o build falha se uma foto ficar sem tipo.
- **Fotos que não eram roupeiros** (vinham da página de roupeiros do site atual): as estantes 186 e 49, o móvel de nichos 197 e o painel de entrada 179 passam a Móveis por medida em /projetos (projeto-85, 86, 87 e a 49); o ripado 188 passa a Portas e ripados (projeto-88, aparece também em Portas e chão). Sai o pormenor de porta 192. /projetos passa a 88 fotos.

---

### D-048 · 2026-12-15 · Nomes dos produtos: acentos e "Quarto de Casal"
**Decisão:** aprovado pelo Celso. Corrigidos 33 nomes em `src/data/produtos.ts`; muda só o nome mostrado, os slugs e URLs ficam (sem 301).
- **Acentos:** Vénus, Génova, Mónaco, Júpiter, Âncora, Gótica, Osíris; KIKO passa a Kiko.
- **Quartos completos:** "Quarto Casal", "Quarto casal" e "Quarto de casal" passam todos a "Quarto de Casal".
- **Ficam para a cliente:** Avantgard/Avantgarde (já estão nos nomes a confirmar) e Madrid Hall Carvalho (acrescentado; a lista passa a 104). Os nomes no documento da cliente e em `pedidos-fotos-produtos.md` foram acertados.

---

### D-047 · 2026-12-15 · Fotos dos produtos: correções e pedido à cliente
**Decisão:** pedido do Celso ("fotos desfocadas, cortadas, com espaços em branco"). Revistas as fotos dos 385 produtos.
- **Fundo branco (≈300 fotos, principais e de galeria):** o produto é recortado e centrado numa tela 4:3 com 8% de margem, na cor do fundo. Acaba com os cortes nos cartões (cadeiras, aparadores e vitrines altos, cabeceiras, colchões) e com as margens desiguais.
- **18 sofás e cadeirões antigos** (Trade, Times, Neptuno, Home, Vienna, Zeller, Trevor, Stuart, Robson, Lion, Dennis, Cupido, Connor, Luna, Argo, Marli, Karol, Sírio) estavam a 800–880 px: passam às fotos originais da loja do site atual (1600 px, sem o logótipo) e ganham as outras fotos do produto na galeria.
- **Cómoda e Moldura Veneza:** cortada a etiqueta de catálogo.
- **97 produtos** ficam com foto a substituir (pequena demais ou folha de catálogo com texto e várias peças); 53 são de Entrada e arrumação. Lista para a cliente em `pedidos-fotos-produtos.md`, com as características em falta (346 produtos sem características).

---

### D-046 · 2026-12-15 · Produtos do site atual que faltavam (esboço 28)
**Decisão:** aprovado o [esboço 28](design/esbocos/28-produtos-em-falta.html). Comparados os 381 produtos da loja do site atual (todas as páginas) com o catálogo novo, faltavam 42, quase todos de Sofás: as subpáginas e as páginas 2 e 3 não tinham entrado quando a categoria foi feita (D-022). Entram 41; o catálogo passa de 344 para **385** (a D-036 diz "400", mas eram 344).
- **Sofás (+38, passa a 91):** 7 em Sofás de 3 e 2 lugares, 5 em Sofás-cama, 17 em Chaiselongs e sofás de canto, 7 cadeirões e o Pufe Mou em Cadeirões, poltronas e pufes, e o Cadeirão Fredy em Cadeirões relax e elevatórios (as fotos mostram a versão elevatória).
- **Quartos:** Cama de casal Cherry. **Salas de jantar:** 2 salas completas (cadeiras de costas abertas; Fly com 6 cadeiras estofadas).
- **De fora:** Cadeirões Flor, Onda e Amazonas, porque a única foto é uma folha de catálogo com texto (pedido de fotos em `pedidos-ao-cliente.md`).
- **Nomes:** acertados como nos outros produtos ("Lug" → "lugares", "c/" → "com", "Poufs" → "pufes", "Chaíse" → "chaise"). **Características** do site atual, uma por linha, em AO90.
- **Fotos:** as 109 do site atual, sem o logótipo da loja (canto pintado de branco nas fotos de fundo branco, faixa de baixo cortada nas de ambiente), até 1600 px e tratamento habitual.
- **As pastas do Drive** (`Fotos/`) foram revistas de novo: tudo o que servia já está no site; "Recortes Roupeiro" são pormenores de obra e não entram.

---

### D-045 · 2026-12-15 · Backoffice Sanity (esboço 27)
**Decisão:** aprovado o [esboço 27](design/esbocos/27-backoffice-sanity.html). Resolve a P-24 (conta Sanity) e começa a P-37.
- **Conta e plano:** projeto Sanity na conta da **LT Marketing Digital**, plano **grátis**. O papel "Editor" só existe no plano pago (15 $ por lugar e mês), por isso **todos os utilizadores são administradores** (até 20 no plano grátis).
- **Endereço:** `galeriasimpacto.com/admin`, em português de Portugal, sem índice no Google (cabeçalho na `vercel.json`, fica depois do lançamento) e fora do sitemap.
- **Fase 1:** Produtos (por categoria e subcategoria, foto principal, mais fotos, características, etiqueta "Novidade"), Projetos realizados (foto e tipo) e Testemunhos (texto, nome, contexto). Ordem por arrastar em todos. Os textos das páginas ficam para a fase 2.
- **Código:** esquemas em `sanity/`, configuração em `sanity.config.ts`. A ligação no `astro.config.mjs` só entra quando `PUBLIC_SANITY_PROJECT_ID` estiver definido, para o build não depender do Sanity antes de o projeto existir.
- **Falta:** criar o projeto, migrar o conteúdo atual (385 produtos depois da D-046, 84 projetos, 12 testemunhos), passar o site a ler do Sanity no build e reconstruir na Vercel a cada "Publicar".

---

### D-044 · 2026-12-15 · Desempenho e acessibilidade (Lighthouse)
**Decisão:** correções da medição com o Lighthouse (telemóvel, no site da Vercel), aprovadas pelo Celso.
- **Favicon:** o símbolo laranja do logótipo (`public/favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`). Antes não havia, e o pedido a `/favicon.ico` dava erro em todas as páginas.
- **Herói da página inicial:** as fotos 2 a 6 entram uma a uma, ~2,5 s antes da sua vez, e o tamanho máximo baixa para 1920 px. Com "reduzir movimento" só se pede a 1.ª. Desempenho da página inicial: de 79 para 95–98; bloqueio de ~740 ms para 44–194 ms.
- **Barra de topo legível na página inicial:** o véu do herói escurece os 180 px de cima, para a barra de topo e o menu (cabeçalho transparente) se lerem sobre tetos claros. Primeiro pôs-se o degradê no próprio cabeçalho, mas, fixo por cima das fotos animadas, fazia o bloqueio subir para 700–1500 ms.
- **Acessibilidade:** nome no ícone "Orçamento" do cabeçalho; testemunhos sem papéis ARIA inválidos; título "Produtos" invisível nas listagens (ordem dos títulos).
- **Resultado:** desempenho 95–100 e acessibilidade, boas práticas 100 nas 5 páginas medidas. O SEO fica em 66 só por causa do `noindex` de testes (P-43).

---

### D-043 · 2026-12-15 · Página 404 (esboço 26) e título das subcategorias
**Decisão:** aprovado o [esboço 26](design/esbocos/26-pagina-404.html) e o novo título das subcategorias.
- **Página não encontrada** (`src/pages/404.astro`): herói curto com "Página não encontrada" e "A página que procura não existe ou mudou de endereço. Procure o que precisa ou comece por uma das nossas divisões." (propostas aprovadas), pesquisa, "Descobrir por divisão" com as categorias e as páginas por medida, "Pedir orçamento" e "Contactos". Sem índice no Google. Substitui a página genérica da Vercel, em inglês.
- **Campo de pesquisa** passa a componente (`CampoPesquisa.astro`), partilhado pela Pesquisa e pela 404.
- **Subcategorias:** o h1 passa a ser a subcategoria (ex.: "Sofás de 3 e 2 lugares"), com a categoria em sobretítulo. Ao trocar de filtro, mudam o h1, o sobretítulo e o título do separador.

---

### D-042 · 2026-12-15 · Ajustes finais (1.ª e 2.ª rondas)
**Decisão:** correções da revisão geral, aprovadas pelo Celso.
- **Heróis das páginas por medida** com véu mais escuro (cor `--noite`), para o texto branco se ler sobre fotos claras.
- **Ordem "Relevância" nas categorias:** segue a ordem dos filtros (em Sofás: sofás de 3 e 2 lugares, sofás-cama, chaiselongs e cantos, cadeirões, cadeirões relax); dentro de cada subcategoria fica a ordem do site atual.
- **SEO:** h1 em `/orcamento`; descrições de produto até 160 caracteres; a Estante (ref. E03001), repetida em Entrada e arrumação, aponta a canónica para a de Salas de estar.
- **Morada:** "nº 9" com espaço que não parte, para o número não ficar sozinho noutra linha.

---

### D-041 · 2026-12-14 · Roupeiros por medida: Inspiração por tipos, com renders Movimar (esboço 25)
**Decisão:** aprovado o [esboço 25](design/esbocos/25-roupeiros-movimar.html). A página Roupeiros por medida ganha a secção "Inspiração" no mesmo lugar e com o mesmo título da de Cozinhas (D-040).
- **4 separadores (propostas aprovadas):** Portas de correr (3 fotos), Portas de abrir (4), Closets (6) e Estrutura à vista (6), cada um com uma frase curta.
- **19 dos 31 renders Movimar** (`src/assets/roupeiros/inspiracao-<tipo>-N.jpg`, 2000px). Ficam de fora os ângulos repetidos e os planos de pormenor quase vazios. Os nomes do fornecedor (Movimar, Portland, FLEX, Pablo) não aparecem no site.
- **Mosaico sem vazios** para 3, 4, 6 e 9 fotos. As setas do ecrã inteiro só percorrem o separador aberto. Sem JavaScript, os grupos aparecem todos seguidos.
- **O campo `inspiracao`** (`src/data/medida.ts`) passa a ter grupos com nome e frase. Cozinhas tem um só grupo, sem separadores.

---

### D-040 · 2026-12-14 · Cozinhas por medida: secção Inspiração com fotos Movimar (esboço 24)
**Decisão:** aprovado o [esboço 24](design/esbocos/24-cozinhas-movimar.html). A página Cozinhas por medida ganha uma secção "Inspiração" antes de "Como funciona".
- **Título:** "Inspiração" e "Temos os móveis certos para o seu lar." (vem do site).
- **9 fotos de cozinhas Movimar** (`src/assets/cozinhas/inspiracao-1..9.jpg`, 2000px, tratadas como as outras), em mosaico: a primeira grande; 4 colunas no computador, 2 no telemóvel. Abrem na galeria em ecrã inteiro.
- **Campo novo `inspiracao`** nas soluções por medida (`src/data/medida.ts`), separado de `projetos`: as fotos de fornecedor nunca entram em "Projetos" (D-035).
- Das 12 cozinhas Movimar, ficaram de fora 2 quase repetidas; a outra já é o herói da página.

---

### D-039 · 2026-12-14 · Página Inspiração (esboço 23)
**Decisão:** aprovado o [esboço 23](design/esbocos/23-inspiracao.html). `/inspiracao`, que o menu, o rodapé e o "Ver mais inspiração" da página inicial já ligavam, passa a existir. Resolve a P-16.
- **Herói curto:** "Inspiração" e "Temos os móveis certos para o seu lar." (vem do site), com atalhos para cada ambiente.
- **Os 5 ambientes aprovados na D-019, um por baixo do outro** (não em separadores):
  - Roupeiros por medida, Sala de jantar Toronto e Quarto Toronto, que são o foco da cliente (D-028);
  - depois a Sala de estar Toronto e a Sala de estar Milão, que tinham saído da página inicial.
  - Cada ambiente tem a foto a toda a largura com os pontos, o cartão da peça e "Peças deste ambiente".
- **Links para as páginas de produto (também no bloco da página inicial):**
  - As peças Toronto com página própria levam ao produto e podem ir para o orçamento com o id do produto, como nos cartões. São a cama, a mesa de cabeceira, a cómoda, o aparador, a mesa extensível, a base TV, a estante, a mesa de centro e o móvel bar.
  - A mesa de cabeceira e a cómoda do Quarto Toronto passam a "Mesa de cabeceira Toronto" e "Cómoda Toronto". Têm página de produto, ao contrário do que dizia o esboço.
  - As peças Milão, os camiseiros e os cadeirões continuam a levar à subcategoria.
- **Link para o conjunto [P aprovado]** no fim de cada ambiente: "Ver a Sala de Jantar Toronto completa", "Ver o Quarto Toronto completo", "Ver a Sala de Estar Toronto completa" e "Ver a Sala de Estar Milão completa".
- **Fim da página:**
  - Faixa "Projetos" com as 6 primeiras fotos de /projetos e "Ver projetos".
  - Fecho "Tem dúvidas? Entre em contacto!" com Pedir orçamento e Marcar visita, como nas categorias.
- **Técnica:** os dados dos ambientes estão em `src/data/ambientes.ts`. `Inspiracao.astro` tem o modo `pagina` e a página inicial mostra os 3 primeiros.

---

### D-038 · 2026-12-14 · Páginas legais e sem barra de cookies (esboço 22)
**Decisão:** aprovado o [esboço 22](design/esbocos/22-paginas-legais.html). Ficam feitas `/privacidade`, `/termos` e `/cookies`, que o rodapé e os formulários já ligavam. Resolve a P-18.
- **Política de Privacidade:**
  - É o texto de `/politica-privacidade` do site atual, com correções AO90 e de gralhas. "Registo de cliente" passa a "formulários" e acrescenta-se o link da CNPD.
  - Acrescentos aprovados: que dados recolhemos, a lista de orçamento que fica no navegador, estatísticas sem cookies (Plausible) e alojamento na Vercel.
  - Sai a secção "Decisões Automatizadas": o site não cria perfis. O cliente confirma (P-50).
- **Termos e Condições** (não existiam; proposta aprovada):
  - Quem somos; o site não vende (as vendas são na loja, com orçamento); preços sob consulta e orçamentos gratuitos; fotografias ilustrativas; propriedade intelectual.
  - Livro de Reclamações, resolução alternativa de litígios e lei portuguesa.
  - Nome legal, NIPC e entidade RAL aparecem como "[… a confirmar]" (P-50).
- **Política de Cookies** (não existia; proposta aprovada): descreve o que o site faz de facto, numa tabela com o mapa do Google, a lista de orçamento e as estatísticas.
- **Sem barra de cookies.** Substitui a barra prevista na spec. O site não guarda cookies sem um clique: o mapa só carrega com "Mostrar mapa", a lista de orçamento usa armazenamento local e a Plausible não usa cookies. Se um dia entrar uma ferramenta com cookies (ex.: Meta Pixel, Google Analytics), a barra volta a ser precisa.
- **Formato:**
  - Um componente (`PaginaLegal.astro`), textos em `src/data/legal.ts` e morada e email vindos de `loja.ts`.
  - Herói curto com a data da última atualização, índice fixo à esquerda (por cima no telemóvel) e texto na coluna de leitura.
  - No fim, links para as outras duas páginas.

---

### D-037 · 2026-12-14 · Página de pesquisa e sugestões no cabeçalho (esboço 21)
**Decisão:** aprovado o [esboço 21](design/esbocos/21-pesquisa.html). A caixa "Procurar móveis…" do cabeçalho e o ícone da lupa no telemóvel abrem `/pesquisa?q=`.
- **Onde procura:** nos 400 produtos (nome, subcategoria e categoria), nas categorias e subcategorias do catálogo e nas 3 páginas por medida.
- **Como compara:**
  - ignora acentos e maiúsculas;
  - aceita singular e plural ("cadeirões" encontra "cadeirão");
  - todas as palavras têm de aparecer, e basta o início de cada uma.
  - As páginas por medida aparecem em destaque com uma só palavra (roupeiro, closet, cozinha, porta, ripado, chão).
- **Página:**
  - Herói curto com o campo grande e o botão "Procurar".
  - Depois as categorias que batem certo, com o número de produtos, e "N produtos" com os mesmos cartões das categorias, 24 de cada vez, com "Ver mais produtos".
  - Sem nada escrito: título "Pesquisa", cursor no campo e atalhos para as 6 categorias.
  - Sem resultados: "Não encontrámos resultados para "…"", o texto sobre a loja, Marcar visita, WhatsApp e Ligar 917 041 180, e "Ou veja as categorias".
- **Textos novos aprovados:** títulos e contagens, o bloco sem resultados e "Ou veja as categorias".
- **Sugestões no cabeçalho:** até 2 categorias e 5 produtos com foto, e "Ver os N resultados →". Funcionam com as setas do teclado, Enter e Escape. O índice (`/pesquisa-indice.json`, 14 KB comprimido) só é pedido quando se clica na caixa.
- **Técnica:**
  - Site estático: a página traz todos os cartões escondidos (57 KB comprimida) e um script mostra os que batem certo.
  - Comparação partilhada em `src/data/pesquisa.ts`; dados em `src/data/pesquisaIndice.ts`.
  - A página é `noindex` e fica fora do sitemap.
- Completa a parte da pesquisa prevista no mockup da homepage (D-008) e em `navegacao.md`.

---

### D-036 · 2026-12-14 · Produtos Moher em Sofás (esboço 20)
**Decisão:** aprovado o [esboço 20](design/esbocos/20-produtos-moher.html). Entram 35 produtos novos do fornecedor Moher, a partir da pasta `Fotos/Moher`. Sofás passa de 18 para 53 produtos; o site fica com 400.
- **Subcategoria nova "Cadeirões relax e elevatórios"** em Sofás (`/sofas/cadeiroes-relax-e-elevatorios`), com 25 cadeirões: Alma, Bali, Baltic, Bilbao, Boston, Capri, Cielo, Córdoba, Diana, Goya, Hércules, Iris (junta o "Iris claro"), Júpiter, Lara, Leonardo, Lisboa, Lúxor, Mónaco, Neo, New Grecia, Nordic, Picasso, Toledo XL, Venecia e Vénus.
- **Nas subcategorias que já existem:**
  - Cadeirões, poltronas e pufes: Cadeirão Dakota, Cadeirão Montana e "Pufes e mesa de apoio".
  - Sofás de 3 e 2 lugares: Sofá Aura, Pure, Vita, Zen e Toledo.
  - Sofás-cama: Sofá-cama Fantasy e Fénix.
- **Nomes:** o modelo vem dos ficheiros do fornecedor, com acentos em português, e o tipo vai à frente, como nos produtos atuais. Proposta aprovada.
- **Sem etiqueta "Novidade"** e **sem características**: não há texto do fornecedor e não se inventam especificações (P-48).
- A marca Moher não aparece no site.
- **Fotos:**
  - A primeira é a do cartão; até 7 mais vão para a galeria do produto (161 fotos no total).
  - Fundo transparente passa a branco, máx. 1600px, tratamento habitual.
  - Ficaram de fora: ficheiros marcados "No válido" pelo fornecedor, desenhos com medidas, fotos no armazém, a etiqueta de envio e repetidos (jpeg/tiff).
  - Dependem da P-47.

---

### D-035 · 2026-12-14 · Páginas por medida com as fotos novas (esboço 19)
**Decisão:** aprovado o [esboço 19](design/esbocos/19-por-medida-fotos.html). Só mudam fotos; textos e estrutura ficam como na D-025 e na D-029.
- **Roupeiros por medida:**
  - Herói: render Movimar de roupeiro de correr em madeira e bordeaux (ROU23, 2000px). Substitui a foto de 1920×823.
  - Bloco "Closet à Medida": closet aberto verde-salva Movimar (ROU12, 1600px). Substitui a foto de 544×408.
  - Projetos realizados: as 39 montagens novas primeiro e depois 14 fotos do site, 53 no total. Saem 3 fotos do site que se repetem em /projetos ou não são roupeiros (185, 190, 191).
- **Cozinhas por medida:** as 11 cozinhas novas à frente das 19 que já lá estavam (30). O herói fica igual: já era uma foto Movimar.
- **Portas e chão:** a secção "Projetos realizados" passa a aparecer depois do catálogo, com as 10 montagens de portas e ripados.
- **Regras:**
  - As fotos Movimar (do fornecedor) só se usam em heróis e blocos, nunca nas galerias de "Projetos realizados", que mostram só trabalho da loja.
  - A utilização das fotos do fornecedor depende da P-47.
- **Ficheiros:** as galerias usam os ficheiros de `src/assets/projetos/` (`projetos/projeto-NN` em `medida.ts`), sem duplicar fotos. A ordem é a de /projetos.

---

### D-034 · 2026-12-14 · Página Projetos (esboço 18)
**Decisão:** aprovado o [esboço 18](design/esbocos/18-projetos.html). A página /projetos entra na v1 (P-16, parte de /projetos).
- **Fotos:**
  - 84 fotos: 67 da pasta `Fotos/` que o Celso deixou (montagens da loja de 2023 e 2026) e as 17 fotos de trabalhos da loja guardadas do site atual, com o logótipo cortado. Saiu uma repetida do site atual: a base de TV, que é a mesma da foto 04.
  - Ficheiros numerados `src/assets/projetos/projeto-NN.jpg`. **Nunca nomes de clientes**, que só existem nos nomes das pastas.
  - Tratamento habitual. A marca do telemóvel foi cortada em 2 fotos.
  - Ficaram de fora: pormenores de montagem, obras por acabar, fotos "Antes" (defeitos) e repetidas.
- **Galeria:**
  - Filtros Todos · Roupeiros e closets (39) · Cozinhas (11) · Portas e ripados (10) · Móveis por medida (24). Os nomes dos filtros são texto novo aprovado.
  - Em "Todos" aparecem 12 fotos, escolhidas à mão entre as melhores, com "Ver mais projetos"; cada categoria mostra-se inteira.
  - Ecrã inteiro com setas que só percorrem o que o filtro mostra, e a categoria como legenda.
  - Os móveis muito compridos (aparadores, bases de TV) aparecem inteiros, sem corte.
  - Sem páginas por projeto, porque não há texto de cada obra.
  - Dados em `src/data/projetos.ts`.
- **Textos novos aprovados:**
  - Frase do herói: "Alguns dos trabalhos que fizemos para os nossos clientes: roupeiros, cozinhas, portas e móveis por medida, montados pela nossa equipa."
  - "Cada projeto começa por uma conversa", com o texto do site para marcar visita, "Marcar visita" (laranja) e "Pedir orçamento", e os 4 passos das páginas por medida (P-11).
- No fim, Testemunhos e "Visite-nos!".
- **A pasta `Fotos/`** (1,6 GB) fica fora do git (`.gitignore`). As fotos Movimar (renders de roupeiros e cozinhas) ficam para as páginas por medida; as fotos Moher (cerca de 35 modelos de cadeirões relax e elevatórios e sofás) ficam para produtos novos.

---

### D-033 · 2026-12-14 · Páginas Serviços e Perguntas frequentes (esboço 17)
**Decisão:** aprovado o [esboço 17](design/esbocos/17-servicos-faq.html).
- **/servicos** (substitui /transporte-montagem, 301 já configurado):
  - Herói com a foto da carrinha da loja, na versão original de 2000px. No ecrã largo a foto fica na metade direita, para o texto não ficar por cima das letras da carrinha.
  - "Transporte e montagem" e o texto da página do site, com duas correções: "de todos os seus" e maiúsculas a meio da frase.
  - Botões "Pedir orçamento" (abre /contactos#visita já com o assunto "Pedir orçamento") e "Ligar 929 143 784" (Coordenação da loja e equipas de distribuição).
  - Os 4 serviços grátis com o texto do site e as âncoras do rodapé (#entrega-e-montagem, #assistencia-tecnica, e também #orcamentos). O subtítulo "Durante os primeiros 2 anos" é texto novo aprovado.
  - A faixa "Orçamentos gratuitos · Assistência técnica ao cliente · Transporte em viaturas próprias · Promoções vantajosas", depois "Ver perguntas frequentes", Testemunhos e "Visite-nos!".
  - **Sem as 3 fotos da página antiga:** são imagens de banco da Wix (prefixo 11062b_), com licença só para sites alojados na Wix.
- **/perguntas-frequentes** (resolve P-28):
  - 11 perguntas em 3 temas (Entrega e montagem · Orçamentos · Visitar a loja), com atalhos no topo.
  - Acordeão nativo (`<details name>`, abre uma de cada vez, sem JavaScript) e dados estruturados FAQPage.
  - Fecha com "Não encontrou a resposta?" (Contactos · WhatsApp) e o "Visite-nos!" com "Ligar".
  - Perguntas e redação aprovadas; as respostas usam só factos do site. Morada e horário vêm de `loja.ts`.
  - Duas respostas estão online mas a confirmar com o cliente (P-46).
  - Dados em `src/data/perguntas.ts`, para passar depois para o Sanity (P-37).

---

### D-032 · 2026-12-14 · Páginas Contactos e Sobre nós (esboço 16)
**Decisão:** aprovado o [esboço 16](design/esbocos/16-contactos-sobre.html). Os textos vêm das páginas Contactos, Início e Transporte e montagem do site atual. Os dados vêm de `src/data/loja.ts`.
- **/contactos:**
  - Herói curto azul-noite com "Contactos" e "Contacte-nos para esclarecer as suas dúvidas…".
  - "Tem dúvidas? Entre em contacto!" com os 4 telefones por departamento, cada um com "Ligar", mais o email de atendimento geral e o WhatsApp.
  - Formulário "Entre em contacto" na âncora `#visita`, para onde leva "Marcar visita". Campos novos aprovados: "Assunto" (Marcar visita · Pedir orçamento · Outra questão) e "Dia preferido para a visita (opcional)", que só aparece com "Marcar visita". O botão é "Enviar mensagem". O envio fica para o fim (P-42).
  - No fim, o "Visite-nos!" com "Ligar" no lugar de "Marcar visita".
- **/sobre:**
  - Herói em duas colunas, com "Desde 1990 em Corroios", "Apaixone-se pela sua casa", "Vasta gama de móveis e roupeiros por medida." e a foto da fachada ao lado. Fica ao lado porque a foto só tem 604px e não pode ser ampliada.
  - A história (texto de 1990 do site, em AO90).
  - Números que contam ao entrar no ecrã: 1990, 30 km, 2 anos e o total do catálogo (365). As legendas são texto novo aprovado.
  - Os 4 serviços grátis da página Transporte e montagem, com "Saber mais sobre os serviços" (leva a /servicos).
  - Testemunhos e "Visite-nos!".
- O componente `VisiteNos` passa a aceitar `id` e `ligar`. A secção "Descobrir por divisão" da página inicial ganha a âncora `#divisoes`, para onde leva "Ver produtos".

---

### D-031 · 2026-12-14 · Categorias Salas de estar, Entrada e arrumação e Colchões (esboço 15)
**Decisão:** aprovado o [esboço 15](design/esbocos/15-salas-estar-entrada-colchoes.html), com as regras da D-030. O menu Produtos fica completo.
- **Salas de estar: 27 produtos.** Salas de estar completas 15 (subcategoria nova) · Bases de TV 2 · Mesas de centro 1 · Estantes 9.
- **Entrada e arrumação: 65 produtos.** Consolas 29 · Sapateiras 2 · Móveis de entrada 31 (subcategoria nova: "Móvel 66", "Madrid Hall Carvalho"…) · Bengaleiros e cabides 3. Os nomes são os do site. As colagens de catálogo com vários modelos ficam no fim de cada subcategoria.
- **Camiseiros e Espelhos** saem do menu até haver produtos, porque no site atual estão vazias. O 301 de `/camiseiros-e-espelhos` passa a levar a `/entrada-e-arrumacao`, e o ponto "Camiseiros" da Inspiração liga para a categoria.
- **Colchões: 55 produtos**, da antiga página "Universo do sono", já sem o nome da outra loja (D-026). Colchões 30 · Bases e estrados 8 · Almofadas, protetores e toppers 17 (subcategoria nova). As 4 cabeceiras foram para Quartos › Camas.
- As 11 fotos de trabalhos da loja vão para Projetos (`design/assets/site-atual/projetos-loja/`). "Ref. E03001" passa a "Estante (ref. E03001)". Os repetidos (Chiado Hall Branco ×3, Sala de Estar Toronto) ficam num só produto.
- **Fotos:** nas fotos de produto sobre fundo branco (colchões, bases, almofadas, Móvel 62 e 63), o logótipo foi pintado de branco em vez de cortado. Nas outras foi cortado; em 5 foi corrigido à mão.
- Heróis com as fotos dos cartões da página inicial (D-018). O bloco "Precisa de ajuda a escolher?" usa a Estante Toronto, a Consola Milão e a foto de Colchões.

---

### D-030 · 2026-12-14 · Categorias Quartos e Salas de jantar (esboço 14)
**Decisão:** aprovado o [esboço 14](design/esbocos/14-quartos-salas-jantar.html). As duas categorias usam o modelo dos Sofás (D-022, D-028), com os produtos do site atual (incluindo as páginas 2 e 3) em `src/data/produtos.ts`:
- **Quartos: 71 produtos.** Quartos completos 62 · Camas 6 · Mesas de cabeceira 1 · Cómodas 2.
- **Salas de jantar: 69 produtos.** Salas de jantar completas 23 · Aparadores 18 · Mesas de refeição 4 · Cadeiras 17 · Vitrines 7.
- **Subcategorias novas, "Quartos completos" e "Salas de jantar completas":** cada produto fica numa só subcategoria. No site atual, os conjuntos apareciam em várias ao mesmo tempo. Os conjuntos aparecem primeiro.
- Os 11 produtos que só têm o código do fornecedor ficam como "Aparador (ref. R_…)" ou "Vitrine (ref. R_…)", no fim da lista, até a Ana dar os nomes.
- As 8 fotos de trabalhos da loja ("N - Galerias Impacto - Aparador/Cómoda") saem do catálogo e vão para a página Projetos (guardadas em `design/assets/site-atual/projetos-loja/`).
- Os produtos repetidos ficam juntos num só produto, com as fotos na galeria: Paris, Dubai, Génova II, Veneza e Kelly nos quartos; Viena e Toronto nas salas de jantar. "Cama de Casal Magestic" era a mesma foto da "Cama Majestic" e fica só esta. Os nomes em maiúsculas ou com erros foram acertados ("Sala de Jantar Madrid Nogueira", "Móvel Bar Toronto", "Mesa Extensível Toronto").
- **Fotos:** a marca de água foi procurada nos 4 cantos e cortada (corte à mão em 9 fotos de catálogo; na do Quarto Invicto, o logótipo dentro da foto foi desfocado). Muitas fotos de fornecedor são digitalizações de catálogo pequenas, com texto e referências.
- Heróis com as fotos Toronto da loja; o bloco "Precisa de ajuda a escolher?" usa a Cama Toronto e o Aparador Toronto.

---

### D-029 · 2026-12-14 · Cozinhas por medida e Portas e chão (esboço 13)
**Decisão:** aprovado o [esboço 13](design/esbocos/13-cozinhas-portas.html). As duas páginas usam o modelo das páginas por medida (D-025, D-028); os dados estão em `src/data/medida.ts`.
- **/cozinhas-por-medida:** herói com a cozinha-03; sobretítulo "Cozinhas personalizadas à sua medida" (texto novo aprovado); faixa "Visite-nos em Corroios, no Seixal, garantimos a melhor qualidade preço!" (do site); os 4 passos animados; 19 projetos, primeiro os reais (19 → 7) e as 6 fotos de estúdio no fim, com 8 visíveis e "Ver mais projetos". Não há bloco de texto nem testemunhos, porque o site não os tem; as secções aparecem quando houver conteúdo.
- **/portas-e-chao:** herói com os ripados; "A melhor relação qualidade preço!" (do site); "Portas, pavimento vinílico, escadas e ripados." e "Ver produtos" (textos novos aprovados). No lugar dos projetos há um **catálogo "Os nossos produtos"** com os nomes do site, em 3 grupos (Portas 20, Pavimentos e escadas 6, Ripados 8). Tem filtros no topo, ecrã inteiro com o nome e setas que só percorrem o grupo filtrado, e **"Adicionar ao orçamento" em cada modelo**.
- Ambas as páginas mostram o telefone 913 887 539 (Cozinhas, portas e chão), no pedido e na barra fixa do telemóvel.
- **Fotos:** as 53 fotos são do site atual (galerias, incluindo as páginas 2 e 3). Foi cortada a faixa de baixo (18%) para tirar a marca de água, e as fotos têm o tratamento habitual.

---

### D-028 · 2026-12-14 · Alterações da reunião: leitura 50+, movimento, Inspiração e formulário (esboço 12)
**Decisão:** aprovado o [esboço 12](design/esbocos/12-alteracoes-reuniao.html), com as respostas da reunião (D-026):
- **Leitura para 50+ (todo o site, em `design/tokens.css`):** corpo 18px, títulos e legendas maiores, botões de 56px com letra de 17px e contorno de 2px, `--tinta-suave` mais escura. O cabeçalho mantém medidas compactas; entre 1100 e 1440px a pesquisa passa a ícone.
- **Barra de progresso do scroll** laranja por baixo do cabeçalho.
- **Fita a correr** (azul-noite, estrelas laranja; lenta, para ao passar o rato) depois do herói e antes do "Visite-nos": "Desde 1990 em Corroios", os 4 serviços do site e "Roupeiros e cozinhas por medida" (texto novo aprovado). Substitui o traço laranja da faixa de serviços.
- **Inspiração com o foco da cliente:** separadores **Roupeiros por medida** (foto de projeto real; peças "Roupeiros por medida" e "Closet à Medida" com "Ver projetos"), **Sala de jantar Toronto** e **Quarto Toronto**. Saem a Sala de estar Toronto e a Sala de estar Milão. As fotos aproximam-se devagar ao passar o rato.
- **Cartões de produto maiores:** 3 por linha (1 no telemóvel, 2 no tablet), segunda foto ao passar o rato (quando há galeria), "Preço sob consulta", botão "Adicionar ao orçamento" grande e sempre visível. "Também poderá gostar" mostra 3.
- **"Como funciona" animado** nas páginas por medida: 4,5 s por passo, o ícone desenha-se e a barra enche; para com o rato por cima e fora do ecrã.
- **Formulário à vista na página inicial** ("Solicite o seu orçamento", entre os Testemunhos e o "Visite-nos"), com "O que procura?" (rótulos do menu + "Outro") e "Prefere ligar?" (textos novos aprovados).
- **Barra fixa no telemóvel** com "Ligar" (telefone do departamento) e "Pedir orçamento" nas páginas de categoria, produto e por medida; esconde-se quando outro botão laranja está à vista.
- **Pino do mapa com ondas** no "Visite-nos".
- **Fica de fora:** títulos palavra a palavra, botões magnéticos, inclinação 3D, partículas e herói em vídeo.

**Falta:** o envio dos formulários (P-42).

---

### D-027 · 2026-11-23 · Alojamento na Vercel (substitui a Netlify da D-010)
**Decisão:** o site fica alojado na **Vercel**, na equipa "Lt marketing digital", ligado ao repositório do GitHub (publica sozinho a cada `git push` no `main`). Substitui a parte de alojamento da D-010; Astro, Sanity e Plausible mantêm-se.
- `netlify.toml` dá lugar a `vercel.json` (os mesmos 22 redirecionamentos 301).
- Enquanto está em testes, o site leva `X-Robots-Tag: noindex, nofollow` para o Google não o indexar (retirar no lançamento, P-43).

**Falta:** os formulários (a Netlify Forms não funciona na Vercel, P-42).

---

### D-026 · 2026-11-23 · Reunião com o cliente (Ana)
**Decisão:**
- **Sem preços no site:** mostra-se o produto, nunca o valor. Fica "Preço sob consulta" e "Pedir orçamento". Resolve o P-03.
- **Retirar tudo o que é da loja Universo do sono** (nome, moradas, referências). A página de colchões passa a chamar-se só "Colchões" (substitui a nota da D-011 que mantinha "Universo do sono" como título). O 301 de `/universo-do-sono` para `/colchoes` mantém-se, porque só reencaminha o endereço antigo.
- **Mantém-se a imagem de venda de móveis.**
- **Destaque para as secções Roupeiros, Salas de jantar e Quartos.**
- **Formulário mais à vista:** hoje está muito escondido.
- **Produtos apresentados de forma mais apelativa.**
- **Mais movimento e mais funcional para o público 50+**, que é a grande maioria dos clientes (letra e botões maiores, contraste, caminhos simples).

**Falta:** esboço das alterações de destaque, formulário, produtos, movimento e 50+ (regra do esboço primeiro). Domínio, fotos e manuais: ver P-05, P-06, P-39 e P-40.

---

### D-025 · 2026-11-02 · Página "Roupeiros por medida" e modelo das páginas por medida (esboço 11)
**Decisão:** aprovado o [esboço 11](design/esbocos/11-roupeiros-por-medida.html) como modelo de Roupeiros, Cozinhas, e Portas e chão:
- **Herói:** sobretítulo "Roupeiros personalizados à sua medida e standardizados" (maiúsculas corrigidas), título, texto do site, "Solicite o seu orçamento" (laranja) e "Ver projetos".
- **Faixa** com a frase do site e os serviços grátis; **Como funciona** (D-018).
- **Projetos realizados:** fotos reais da galeria do site, sem marca de água. Mostram-se 8, com "Ver mais projetos" e ecrã inteiro com setas.
- **Bloco de texto do site** (nos roupeiros: "Closet à Medida — Closet aberto é uma boa opção?").
- **Testemunhos** sobre a solução.
- **"Solicite o seu orçamento"** com o telefone do departamento e um **formulário curto** (Netlify Forms `orcamento`, campo `origem` com o nome da solução).
- Dados de cada solução em `src/data/medida.ts`.

**Falta:** acabamentos (P-33).

---

### D-024 · 2026-11-02 · Página de orçamento (esboço 10)
**Decisão:** aprovado o [esboço 10](design/esbocos/10-orcamento.html):
- `/orcamento`: título "Pedir orçamento" com a introdução de /transporte-montagem. A lista de orçamento ("O seu orçamento", "Remover", "Continuar a ver produtos") fica à esquerda e o formulário ("Os seus dados") à direita.
- **Campos:** Nome, Telefone e **Email obrigatórios** (o Celso acrescentou o email); Localidade (substitui "Morada": só serve para a distância de entrega), Medidas aproximadas e Mensagem opcionais; "Como prefere ser contactado?" (Telefone, WhatsApp, Email); consentimento "Li e concordo com a política de privacidade." (vem do site).
- Botão laranja "Enviar pedido de orçamento" e a nota "Orçamento gratuito e sem compromisso.". Pode pedir-se orçamento com a lista vazia.
- Envio pela **Netlify Forms** (`name="orcamento"`, anti-spam com campo isco). Os produtos da lista seguem num campo escondido.
- `/orcamento/enviado`: "Obrigado! Recebemos o seu pedido.", a frase do site sobre a resposta, a morada, o horário e "Voltar à página inicial". A lista esvazia e conta como conversão no Plausible.

**Falta:** o email de destino dos pedidos (P-14).

---

### D-023 · 2026-11-02 · Modelo da página de produto (esboço 09)
**Decisão:** aprovado o [esboço 09](design/esbocos/09-produto.html), no endereço `/[categoria]/[subcategoria]/[produto]`:
- **Galeria** 4:3 com miniaturas, setas, deslizar no telemóvel, zoom ao passar o rato e foto em ecrã inteiro ao clicar.
- **Informação** (fixa ao fazer scroll no desktop): subcategoria, nome, características do site atual (corrigidas para o AO90: "incluídas", "sintéticos", "chaise"), "Preço sob consulta · Orçamento gratuito, sem compromisso".
- **Ações:** "Adicionar ao orçamento" (laranja), WhatsApp com a mensagem "Olá! Gostava de saber mais sobre o [produto].", e Ligar para o departamento certo (917 041 180 para mobiliário, colchões e roupeiros; 913 887 539 para cozinhas, portas e chão).
- Bloco de serviços (entregas, montagem, assistência) e "Também poderá gostar" (4 produtos da mesma subcategoria).
- Schema.org `Product` para o Google.

**Falta:** dimensões e materiais (P-36).

---

### D-022 · 2026-11-02 · Modelo da página de categoria (esboço 08)
**Decisão:** aprovado o [esboço 08](design/esbocos/08-categoria.html) como modelo para todas as categorias:
- Herói curto com foto de ambiente, migalhas, título e "N produtos".
- Barra fixa com chips de subcategoria (com contagem) e "Ordenar por" (Relevância, Novidades, Nome A–Z). Cada subcategoria tem a sua página (`/[categoria]/[subcategoria]`); os chips filtram sem recarregar.
- Grelha de 3 colunas (2 no mobile). Cartão com foto 4:3, etiqueta (ex.: "Novidade"), subcategoria, nome, "Adicionar ao orçamento" e "Ver produto". **Sem preço** até à decisão do P-03.
- Bloco "Precisa de ajuda a escolher?" depois dos 6 primeiros produtos; fecho com "Tem dúvidas? Entre em contacto!", "Pedir orçamento" (laranja) e "Marcar visita".
- Nomes dos produtos com as abreviaturas por extenso ("3 Lug c/ 2 poufs" → "3 lugares com 2 pufes").
- Produtos em `src/data/produtos.ts` até o CMS estar ligado (P-24). Por agora, só Sofás (18 produtos do site atual). A subcategoria de cada produto foi atribuída pelo nome e pela foto e tem de ser confirmada pelo cliente.

---

### D-021 · 2026-11-02 · Testemunhos: os 12 do site, em carrossel
**Decisão:** a secção de testemunhos passa a ter os **12 testemunhos reais** do carrossel do site atual (enviados pelo Celso em capturas de ecrã; a leitura automática do site só tinha apanhado o primeiro). O texto é o do site, com a ortografia atualizada para o AO90 (projecto → projeto, efectuado → efetuado, espectaculares → espetaculares, excepcionais → excecionais), como já se tinha feito com "equipa". Carrossel sem passagem automática: setas simples, contador "01 / 12" e barra de progresso laranja ([esboço 07b](design/esbocos/07b-controlos-testemunhos.html), opção A, escolhida em vez dos 12 pontos com setas em caixa), deslizar no telemóvel e setas do teclado. Dados em `src/data/testemunhos.ts`.
**Resolve:** P-09.

---

### D-020 · 2026-11-02 · Testemunhos e "Visite-nos!" (esboço 07)
**Decisão:** aprovado o [esboço 07](design/esbocos/07-testemunhos-visita.html):
- **Testemunhos** (`fundo-alt`): "Testemunhos" e "O que dizem os nossos clientes" (vêm do site), com a citação real da Carla Sousa e "Roupeiro por medida". **"equipe" corrigido para "equipa".** Passa a carrossel quando houver 3 testemunhos (P-09). Os dados ficam em `src/data/testemunhos.ts`.
- **Visite-nos!** (âncora `#visita`): fotos da fachada e da carrinha, morada com a referência do site (pastelaria Santa Isabel e parque infantil), horário, telefone, e os botões "Como chegar" (laranja) e "Marcar visita".
- **Mapa do Google só ao clicar** em "Mostrar mapa" (RGPD: não instala cookies de terceiros sem uma ação da pessoa).

---

### D-019 · 2026-11-02 · Inspiração para a casa (esboço 06)
**Decisão:** aprovada a versão 2 do [esboço 06](design/esbocos/06-inspiracao.html):
- Sobretítulo "Inspiração", título "Temos os móveis certos para o seu lar." (vem do site) e o link "Ver mais inspiração".
- **4 separadores:** Sala de estar, Sala de jantar e Quarto Toronto, e Sala de estar Milão. Fotos a toda a largura, todas na mesma proporção, sem marca de água.
- **Pontos laranja** sobre as peças. As peças Toronto com foto de produto têm "Adicionar ao orçamento" e "Ver peça". As restantes (quarto Toronto e Milão) mostram o nome da categoria, um recorte do ambiente e "Ver peças".
- "Peças deste ambiente" por baixo, a deslizar na horizontal no mobile.
- Nomes da galeria corrigidos ("Móvel bar Toronto", "Mesa extensível Toronto").
- Odessa e Viana ficam de fora: as fotos são demasiado pequenas para a largura toda.
- O mosaico "Quartos" em "Descobrir por divisão" passa para a foto q44, para não repetir o Quarto Toronto.
- "Adicionar ao orçamento" grava na lista de orçamento (`src/scripts/orcamento.ts`) e atualiza o contador do cabeçalho.

---

### D-018 · 2026-11-02 · Soluções por medida (esboço 05)
**Decisão:** aprovado o [esboço 05](design/esbocos/05-solucoes-por-medida.html), a seguir a "Descobrir por divisão", com fundo `fundo-alt`:
- Sobretítulo "Por medida", título "Personalizados à sua medida" (adaptado do site) e a introdução "Especialistas em fazer clientes satisfeitos... Seja o próximo!".
- Dois cartões, **Roupeiros** (copy do site, link "Conheça a nossa oferta!") e **Cozinhas** ("Na Galerias Impacto realizamos cozinhas por medida, à sua medida.", link "Ver cozinhas"), cada um com foto principal 4:3 e 3 miniaturas de **projetos reais** da galeria do site (`design/assets/medida/`).
- **Como funciona:** 4 passos (Visita à loja · Medição · Projeto e orçamento · Montagem). Mantêm-se, mas o cliente ainda tem de os confirmar (P-11).
- Fecho em `noite` com a nota dos orçamentos (1h antes do fecho) e o botão laranja "Solicite o seu orçamento".

**Falta:** os acabamentos (P-33).

---

### D-017 · 2026-11-02 · Laranja nos pormenores (esboço 04)
**Decisão:** aprovado o [esboço 04](design/esbocos/04-laranja-pormenores.html). O laranja passa a aparecer nos pormenores:
- sublinhado nos itens do menu (hover e painel aberto);
- telefone da barra de topo e telefones do rodapé;
- traço antes do sobretítulo do herói;
- linha no topo da faixa de serviços, com os ícones em laranja (o moodboard prevalece sobre o índigo do manual);
- traço por cima dos títulos de secção;
- setas dos mosaicos, barra na base ao passar o rato e etiqueta "Por medida" (fundo laranja, texto `sobre-laranja`);
- traço por baixo dos títulos das colunas do rodapé.

As regras da marca mantêm-se: nunca texto branco sobre laranja, um só botão laranja por ecrã, laranja em cerca de 10% do ecrã. **Daqui em diante, as secções novas seguem este padrão** (traço laranja nos títulos, pormenores interativos em laranja).

---

### D-016 · 2026-11-02 · Tema claro fixo e tratamento das imagens
**Decisão:**
- **O site fica sempre no tema claro** (`data-theme="light"` e `color-scheme: light`), mesmo com o browser ou o sistema em modo escuro. O tema escuro continua em `design/tokens.css` para uma ativação futura.
- **Tratamento das fotos** (aprovado depois do esboço 03b): recortar já no formato em que a foto aparece (por exemplo, 3:4 nos mosaicos), sem ampliar, com um ligeiro alisamento dos defeitos de compressão, +4% de luz, +10% de saturação, +5% de contraste e nitidez suave. A sombra sobre os mosaicos é mais leve (noite a 50%, 35% da altura) e o nome leva uma sombra no texto.
- Fotos novas em Quartos (q22) e Colchões (q31), ambas da página de quartos do site atual. **A foto do interior da loja (Molaflex/Black Friday) não pode ser usada em lado nenhum.**

**Porquê:** com o modo escuro do browser, a homepage ficava toda azul-noite a partir do herói. As fotos ficavam pixelizadas porque eram ampliadas e esticadas para preencher o mosaico.

---

### D-015 · 2026-11-02 · Faixa de serviços e "Descobrir por divisão" (esboço 03)
**Decisão:** aprovado o [esboço 03](design/esbocos/03-servicos-categorias.html):
- **Faixa de serviços** a seguir ao herói: Orçamentos grátis · Entregas grátis · Montagem grátis · Assistência grátis, com os textos de /transporte-montagem (três deles encurtados, aprovados) e o link "Saiba mais". "Promoções vantajosas" fica fora da homepage.
- **Secção de categorias** com o título **"Descobrir por divisão"** e a introdução do site ("Colocamos ao seu dispor vários artigos de mobiliário…").
- **8 mosaicos 3:4 em 4×2** (2 colunas no mobile): as 6 categorias, mais Roupeiros e Cozinhas por medida com a etiqueta "Por medida". Portas e chão fica no menu.
- Fotos do site atual, limpas, em `design/assets/categorias/`.

**Porquê (4×2):** 8 mosaicos fecham certo nas 2 colunas do mobile e nas 4 do desktop, e com 4 colunas a secção fica mais compacta.
**Notas para o fim:** P-29 a P-32.

---

### D-014 · 2026-11-02 · Ajuste ao copy do herói
**Decisão:** o sobretítulo passa a "Desde 1990 em Corroios" e o texto de apoio a "Visite-nos em Corroios, garantimos a melhor qualidade-preço!" (sem "no Seixal"). Substitui esta parte da D-013.

---

### D-013 · 2026-11-02 · Herói da homepage e botão de WhatsApp (esboço 02)
**Decisão:** aprovada a versão 3 do [esboço 02](design/esbocos/02-heroi-whatsapp.html):
- **Herói:** sobretítulo "Desde 1990 · Corroios, Seixal", título "Apaixone-se pela sua casa" (vem do site), texto "Visite-nos em Corroios, no Seixal, garantimos a melhor qualidade-preço!", botões "Pedir orçamento" (laranja) e "Visite-nos!" (contorno).
- **Imagem:** 6 fotografias do site atual em loop, com efeito de vídeo (6 s por foto, transição suave e zoom lento), **sem botão de pausa**. Para manter a acessibilidade, a sequência para com o rato ou o foco em cima e fica parada na primeira foto com `prefers-reduced-motion`. A sexta foto é a dos ripados.
- **Marcas de água** retiradas com o corte da faixa de baixo de cozinha-05, cozinha-06 e ripados (`design/assets/heroi/`).
- **WhatsApp:** botão fixo em todas as páginas, só com o símbolo (fundo verde, símbolo em `noite`).

**Porquê:** uma sequência de fotos é mais leve e mais fácil de atualizar do que um vídeo, com o mesmo efeito. Tirar a marca de água dá um aspeto premium.

---

### D-012 · 2026-11-02 · Copy do site atual e esboço aprovado do cabeçalho e rodapé
**Decisão:**
- **Regra permanente:** usa-se sempre o copy do site atual. Texto novo só com aprovação do Celso. Antes de construir qualquer componente ou página há um esboço (HTML local em `design/esbocos/`) para aprovar.
- Aprovado o [esboço 01](design/esbocos/01-cabecalho-rodape.md) (cabeçalho, mega-menus, menu mobile e rodapé), com a **opção B**: o copy do site com correções de maiúsculas, gralhas e AO90 (tabela §4 do esboço). A spec §7.3 e `src/data/loja.ts` foram alinhados com este texto.
- Aprovadas as propostas: remover "Iniciar Sessão | Registar" (resolve P-19), remover o crédito "Powered by Páginas Amarelas", pesquisa com "Procurar móveis…" e links "Ver tudo".
- O aviso junto aos telefones passa a ser o do site: "(Custo de chamada para rede fixa/móvel nacional)".

**Porquê:** é o texto que a loja já validou. As correções só tiram erros, sem mudar o sentido.

### D-011 · 2026-11-02 · Arquitetura de navegação aprovada
**Decisão:** aprovada a [navegacao.md](navegacao.md) v1.0, que substitui o mapa da spec §4:
- O site funciona como loja online sem checkout. A **lista de orçamento** substitui o carrinho ("Adicionar ao orçamento" → `/orcamento`). Fica guardada no browser, sem conta, e não há favoritos à parte.
- Catálogo em 3 níveis, com URLs `/[categoria]/[subcategoria]/[produto]` e uma categoria principal por produto.
- Menu: Produtos (mega-menu) · Por medida · Inspiração · Projetos · A loja, mais pesquisa, lista de orçamento e "Marcar visita" (botão de contorno).
- **"Colchões"** substitui "Universo do sono" no menu (`/colchoes`) e **"Entrada e arrumação"** substitui "Peças diversas".
- "Sofás-cama" e "Consolas" passam a subcategorias próprias.
- "Promoções" só aparece no menu com uma campanha ativa, ligada no CMS.
- `/pedir-orcamento` passa a `/orcamento`. Novas páginas: `/novidades`, `/perguntas-frequentes`, `/pesquisa`.
- Filtros por categoria como em navegacao.md §2, incluindo a etiqueta "Em exposição na loja" e o filtro de marca nos colchões, se houver dados.

**Porquê:** é o padrão de loja online que o público reconhece. Os nomes descritivos ajudam a encontrar e são melhores para SEO, e a lista de orçamento dá à loja pedidos mais completos.
**Resolve:** P-17.

### D-010 · 2026-11-02 · Stack: Astro + Sanity + Netlify + Plausible
**Decisão:**
- **Framework:** Astro. O site sai em HTML estático e só usa JavaScript onde é preciso (mega-menu, galeria, filtros). Aceita componentes React se fizerem falta.
- **CMS:** Sanity (produtos, categorias, fotos, testemunhos, projetos). As imagens vêm do CDN da Sanity em AVIF/WebP, com `srcset`.
- **Alojamento:** Netlify, com Netlify Forms para os pedidos de orçamento, uma pré-visualização por alteração e reconstrução automática quando se publica no CMS.
- **Analítica:** Plausible (sem cookies), com eventos de conversão.
- **Fonte:** Poppins alojada no próprio site (`@fontsource`), sem Google Fonts. É melhor para a performance e evita enviar dados a terceiros (RGPD).

**Porquê:** o catálogo não tem checkout nem área de cliente, por isso um site estático é o mais rápido e o mais simples de manter. Next.js seria mais pesado do que o necessário. Um CMS que guarda o conteúdo no repositório (Decap, Keystatic) não escala com as fotos do catálogo. WordPress exige mais manutenção e é mais difícil de deixar rápido.
**Resolve:** P-01 e P-15.
**Falta:** criar as contas da Sanity, da Netlify e do Plausible (P-24) e confirmar quem atualiza o catálogo (P-25).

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
