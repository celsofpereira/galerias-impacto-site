# Lançamento — checklist do dia

Passar o domínio **galeriasimpacto.com** do Wix para o site novo na Vercel. Seguir pela ordem; cada passo diz quem o faz e como se confirma.

**Estado do domínio (2026-12-17):** DNS na PTisp (`ns5/ns6.mydnspt.net`), tratado pelas Páginas Amarelas (P-05). `www` → `balancer.wixdns.net` (Wix); a raiz → `23.236.62.147` (Wix) e redireciona para o `www`. TTL de 1 dia. O MX aponta para o próprio domínio (o Wix não recebe email, por isso deve não haver caixas @galeriasimpacto.com: confirmar no passo 1).

---

## 1. Na semana antes

- [ ] **Email no domínio** (Celso, com a loja): confirmar que ninguém usa um endereço @galeriasimpacto.com. Se alguém usar, os registos MX passam tal e qual para o DNS novo.
- [ ] **TTL baixo** (Páginas Amarelas): pelo menos 24 h antes, baixar o TTL dos registos da raiz e do `www` para 300 s. Assim a mudança chega a todos em minutos.
- [ ] **Domínio na Vercel** (Celso): no projeto `galerias-impacto-site`, Settings → Domains, juntar `www.galeriasimpacto.com` (principal) e `galeriasimpacto.com` (redireciona para o `www`). A Vercel mostra os registos DNS a pôr: guardar esses valores para o passo 3.
- [ ] **Conteúdo de exemplo** (loja ou Celso, P-53): apagar no painel o "Artigo de exemplo" e a "Casa de cliente de exemplo".
- [ ] **Textos por confirmar** (P-50): os Termos ainda têm "[… a confirmar]" (nome legal, NIPC, RAL). Preencher em `src/data/legal.ts` ou decidir lançar assim.
- [ ] **301 dos produtos antigos** (Claude): se a loja mudou ou apagou produtos no painel, correr `node scripts/redirecionar-produtos.mjs`, depois o build e `npm run testar-301`. Tem de dar 701/701.
- [ ] **Plausible** (Celso, P-24): criar o site `galeriasimpacto.com` na conta do Plausible.

## 2. No dia, antes de mudar o DNS

- [ ] **Tirar o `noindex`** (Claude, P-43): em `vercel.json`, apagar o cabeçalho `X-Robots-Tag` da regra `/(.*)`. A regra `/admin(.*)` fica como está.
- [ ] **Plausible** (Celso): na Vercel, juntar `PUBLIC_PLAUSIBLE_DOMAIN=galeriasimpacto.com` (Production). É lida no build, por isso só conta a partir da publicação seguinte.
- [ ] **Publicar** (Claude, com o "sim" do Celso): fazer o commit e o push das duas mudanças. Confirmar que a Vercel publicou sem erros.

## 3. Mudar o DNS

- [ ] **Registos novos** (Páginas Amarelas): a raiz e o `www` com os valores que a Vercel mostrou no passo 1 (normalmente um A para a raiz e um CNAME para o `www`). Não mexer nos NS nem no MX.
- [ ] **Domínio válido** (Celso): na Vercel, os dois domínios ficam "Valid Configuration" e o certificado HTTPS fica emitido (alguns minutos).

## 4. Confirmar que tudo funciona (Claude e Celso, logo a seguir)

- [ ] `https://galeriasimpacto.com` e `http://www.galeriasimpacto.com` vão os dois parar a `https://www.galeriasimpacto.com`.
- [ ] O cabeçalho já não tem `X-Robots-Tag` (`curl -sI https://www.galeriasimpacto.com`). O `/robots.txt` e o `/sitemap-index.xml` abrem.
- [ ] `npm run testar-301 -- https://www.galeriasimpacto.com` dá 701/701.
- [ ] **Formulários:** enviar um pedido de teste ("TESTE site – apagar"). Chega o email à loja e a lead ao LT Go Data; depois apagar a lead.
- [ ] **Painel:** entrar em `/admin`, mudar um texto pequeno e "Publicar". Nos registos da função na Vercel tem de aparecer "IndexNow 200" ou "202" (D-068). Desfazer a mudança.
- [ ] **Plausible:** abrir o site e ver a visita no painel em tempo real.
- [ ] **Meta Pixel:** em "Testar eventos" da Meta, aceitar os cookies no site e ver o PageView.

## 5. Avisar os motores de busca (Celso, no mesmo dia)

- [ ] **Google Search Console:** criar a propriedade de domínio `galeriasimpacto.com` (verificação por registo TXT, com as Páginas Amarelas) e enviar `https://www.galeriasimpacto.com/sitemap-index.xml`.
- [ ] **Bing Webmaster Tools:** importar do Search Console e enviar o mesmo sitemap.
- [ ] **Ficha do Google da loja:** confirmar que o site é `https://www.galeriasimpacto.com` (o domínio é o mesmo, deve estar já certo).

## 6. Fecho

- [ ] **Wix** (Páginas Amarelas): desligar o domínio e o plano só depois de o passo 4 estar todo certo. O texto do site antigo está guardado em `design/site-atual/`.
- [ ] **TTL** (Páginas Amarelas): voltar a subir o TTL (1 dia).
- [ ] **Palavra-passe do painel** (Celso, P-37): entregar à loja como último passo.
- [ ] **Registos** (Claude): mover P-05, P-24, P-37, P-43 e P-53 para "Resolvidos" em `pendentes.md`, com a decisão do lançamento.

## Na semana seguinte

- [ ] **Search Console → Páginas:** ver se aparecem erros 404. Um 404 de um endereço antigo pede um 301 novo em `vercel.json`.
- [ ] **Search Console → Sitemaps:** o estado é "Êxito" e o número de páginas descobertas sobe.
