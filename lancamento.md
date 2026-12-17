# Lançamento — checklist do dia

Passar o domínio **galeriasimpacto.com** do Wix para o site novo na Vercel. Seguir pela ordem; cada passo diz quem o faz e como se confirma.

**Estado do domínio (2026-12-17):** registado na **WebHS**, na conta da Galerias Impacto (vence a 09/08/2028). Os nameservers ainda são os da PTisp (`ns5/ns6.mydnspt.net`, das Páginas Amarelas): `www` → `balancer.wixdns.net` (Wix); a raiz → `23.236.62.147` (Wix). O MX aponta para o próprio domínio, mas **não há email no domínio**: o painel do Wix diz "Sem email comercial" (2026-12-17). Os nameservers podem mudar sem tratar de MX.

**Como se muda (D-085):** os nameservers passam, na WebHS, para os da Vercel. A Vercel fica a gerir o DNS e o HTTPS. A troca demora até 24-48 h a chegar a todos; nesse tempo, uns veem o Wix e outros o site novo, sem o site ficar em baixo.

---

## 1. Na semana antes

- [x] **Email no domínio:** não há ("Sem email comercial" no painel do Wix, 2026-12-17).
- [ ] **Domínio na Vercel** (Celso): no projeto `galerias-impacto-site`, Settings → Domains, juntar `www.galeriasimpacto.com` (principal) e `galeriasimpacto.com` (redireciona para o `www`), e escolher a opção de nameservers da Vercel. Confirmar os nameservers que a Vercel indica (normalmente `ns1.vercel-dns.com` e `ns2.vercel-dns.com`).
- [ ] **Avisar as Páginas Amarelas** (Celso): o domínio vai deixar o Wix; não desligar o Wix nem a zona DNS da PTisp antes de 48 h depois da troca (passo 6).
- [ ] **Painel do Wix** (Celso; Páginas Amarelas → Configurações), antes de o Wix ser desligado:
  - **Configurações de SEO → Google Search Console:** se o site já estiver ligado, anotar a conta Google dona da propriedade (serve no passo 5).
  - [x] **Marketing → SEO e GEO → Gerenciador de redirecionamento de URL:** os 12 do Wix já passaram para o `vercel.json` (2026-12-17).
  - **Marketing → SEO e GEO → Perfil da empresa no Google:** o perfil está ligado ao Wix. Confirmar em business.google.com que a conta Google da loja é **proprietária** do perfil (não só o Wix ou as Páginas Amarelas); sem isso, a loja pode perder o acesso à ficha quando o Wix for desligado.
  - **Clientes e leads** e **Inbox:** exportar os contactos e as mensagens; são da loja e perdem-se com o Wix.
- [ ] **Conteúdo de exemplo** (loja ou Celso, P-53): apagar no painel o "Artigo de exemplo" e a "Casa de cliente de exemplo".
- [ ] **Textos por confirmar** (P-50): os Termos ainda têm "[… a confirmar]" (nome legal, NIPC, RAL). Preencher em `src/data/legal.ts` ou decidir lançar assim.
- [ ] **301 dos produtos antigos** (Claude): se a loja mudou ou apagou produtos no painel, correr `node scripts/redirecionar-produtos.mjs`, depois o build e `npm run testar-301`. Tem de dar 715/715.
- [ ] **Plausible** (Celso, P-24): criar o site `galeriasimpacto.com` na conta do Plausible.

## 2. No dia, antes de mudar o DNS

- [ ] **Tirar o `noindex`** (Claude, P-43): em `vercel.json`, apagar o cabeçalho `X-Robots-Tag` da regra `/(.*)`. A regra `/admin(.*)` fica como está.
- [ ] **Plausible** (Celso): na Vercel, juntar `PUBLIC_PLAUSIBLE_DOMAIN=galeriasimpacto.com` (Production). É lida no build, por isso só conta a partir da publicação seguinte.
- [ ] **Números do painel** (Celso, D-087): no Plausible, criar uma chave da Stats API (Settings › API Keys) e juntá-la na Vercel como `PLAUSIBLE_API_KEY` (Production). Sem ela, o Início do painel continua a dizer "As visitas aparecem aqui depois do lançamento."
- [ ] **Publicar** (Claude, com o "sim" do Celso): fazer o commit e o push das duas mudanças. Confirmar que a Vercel publicou sem erros.

## 3. Mudar o DNS

- [ ] **Nameservers** (Celso): na WebHS, domínio galeriasimpacto.com → Nameservers, trocar `ns5/ns6.mydnspt.net` pelos da Vercel do passo 1.
- [ ] **Domínio válido** (Celso): na Vercel, os dois domínios ficam "Valid Configuration" e o certificado HTTPS fica emitido. Pode levar de minutos a algumas horas; `nslookup -type=NS galeriasimpacto.com 8.8.8.8` mostra quando o Google já vê os nameservers novos.

## 4. Confirmar que tudo funciona (Claude e Celso, logo a seguir)

- [ ] `https://galeriasimpacto.com` e `http://www.galeriasimpacto.com` vão os dois parar a `https://www.galeriasimpacto.com`.
- [ ] O cabeçalho já não tem `X-Robots-Tag` (`curl -sI https://www.galeriasimpacto.com`). O `/robots.txt` e o `/sitemap-index.xml` abrem.
- [ ] `npm run testar-301 -- https://www.galeriasimpacto.com` dá 715/715.
- [ ] **Formulários:** enviar um pedido de teste ("TESTE site – apagar"). Chega o email à loja e a lead ao LT Go Data; depois apagar a lead.
- [ ] **Painel:** entrar em `/admin`, mudar um texto pequeno e "Publicar". Nos registos da função na Vercel tem de aparecer "IndexNow 200" ou "202" (D-068). Desfazer a mudança.
- [ ] **Plausible:** abrir o site e ver a visita no painel em tempo real.
- [ ] **Meta Pixel:** em "Testar eventos" da Meta, aceitar os cookies no site e ver o PageView.

## 5. Avisar os motores de busca (Celso, no mesmo dia)

- [ ] **Google Search Console:** criar a propriedade de domínio `galeriasimpacto.com` (verificação por registo TXT, que o Celso cria no DNS da Vercel) e enviar `https://www.galeriasimpacto.com/sitemap-index.xml`.
- [ ] **Bing Webmaster Tools:** importar do Search Console e enviar o mesmo sitemap.
- [ ] **Ficha do Google da loja:** confirmar que o site é `https://www.galeriasimpacto.com` (o domínio é o mesmo, deve estar já certo).

## 6. Fecho

- [ ] **Wix e PTisp** (Páginas Amarelas): desligar o domínio no Wix, o plano e a zona DNS da PTisp só 48 h depois da troca e com o passo 4 todo certo. O texto do site antigo está guardado em `design/site-atual/`.
- [ ] **Palavra-passe do painel** (Celso, P-37): entregar à loja como último passo.
- [ ] **Registos** (Claude): mover P-05, P-24, P-37, P-43 e P-53 para "Resolvidos" em `pendentes.md`, com a decisão do lançamento.

## Na semana seguinte

- [ ] **Search Console → Páginas:** ver se aparecem erros 404. Um 404 de um endereço antigo pede um 301 novo em `vercel.json`.
- [ ] **Search Console → Sitemaps:** o estado é "Êxito" e o número de páginas descobertas sobe.
- [ ] **Comparar com o Wix** (Plausible e Search Console, ao fim de 30 dias): números do Wix nos 30 dias até 2026-12-17, no painel da Páginas Amarelas (plano Business Basic):
  - 445 sessões, 350 visitantes únicos, 16 cliques para contactar;
  - pesquisas no Google (17/11–15/12): "galerias impacto" 183 impressões e 75 cliques (posição 1,2); "galeria impacto" 20 e 5; "galerias impacto corroios" 14 e 6. Quase todo o tráfego do Google vem do nome da loja.
