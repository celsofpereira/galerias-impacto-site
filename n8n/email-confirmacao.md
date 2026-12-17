# Email de confirmação para quem faz um pedido no site (D-086, esboço 49)

Dois nós a juntar ao fluxo n8n **"[Site Galerias Impacto] Pedidos do site"**, depois do email para a loja (que vem depois da lead no Go Data, D-055). Se a confirmação falhar, o pedido já está guardado.

O nó Webhook do fluxo chama-se aqui `Webhook`; se tiver outro nome, trocar `$('Webhook')` pelo nome certo. O site envia os campos em `body` (`api/contacto.js`): `nome`, `email`, `possivelSpam`, …

## Nó 1 · IF "Não é spam?"

- Condição (Boolean): `{{ $('Webhook').item.json.body.possivelSpam }}` **é falso** → segue para o nó 2. Verdadeiro → não faz nada.
- No nó do email para a loja, ligar a saída a este IF (o IF fica no fim do fluxo).

## Nó 2 · Send Email "Confirmação ao cliente"

- **Credencial:** `SMTP Gmail Galerias Impacto` (a mesma do email da loja).
- **From Email:** `Galerias Impacto <galeriasimpacto1@gmail.com>`
- **To Email:** `{{ $('Webhook').item.json.body.email }}`
- **Subject:** `Recebemos o seu pedido · Galerias Impacto`
- **Email Format:** Both (HTML e texto).
- **Settings → Continue On Fail:** ligado (um email que falha não deve marcar a execução como erro do pedido).

O primeiro nome é limpo antes de entrar no email: só letras, espaços, hífen e apóstrofo, até 30 caracteres. Assim, um nome com código ou ligações não passa para o email.

Expressão do primeiro nome (usada abaixo como `NOME`):

```
{{ String($('Webhook').item.json.body.nome || '').trim().split(/\s+/)[0].replace(/[^\p{L}' -]/gu, '').slice(0, 30) }}
```

### HTML

As cores são os valores de `design/tokens.css` escritos à mão: os programas de email não leem variáveis de CSS. Se os tokens mudarem, mudar aqui.

```html
<!DOCTYPE html>
<html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F5F5F5;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F5F5;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid #DBDBDB;font-family:Poppins,'Helvetica Neue',Arial,sans-serif;color:#1E1E1E;">
  <tr><td style="background:#141640;padding:20px 32px;">
    <img src="https://galerias-impacto-site-rosy.vercel.app/img/logo-negativo.png" width="90" height="44" alt="Galerias Impacto" style="display:block;border:0;">
  </td></tr>
  <tr><td style="padding:32px;font-size:16px;line-height:1.6;">
    <p style="margin:0 0 16px;">Olá {{ String($('Webhook').item.json.body.nome || '').trim().split(/\s+/)[0].replace(/[^\p{L}' -]/gu, '').slice(0, 30) }},</p>
    <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;font-weight:600;">Obrigado! Recebemos o seu pedido.</h1>
    <p style="margin:0 0 24px;">Responderemos às suas mensagens com a maior brevidade possível.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F5F5;"><tr><td style="padding:20px 24px;font-size:14px;line-height:1.6;">
      <strong style="font-size:15px;">Enquanto espera, visite-nos!</strong><br>
      Rua Cidade Lourenço Marques, nº&nbsp;9 · Quinta de São Nicolau · 2855-134 Corroios, Seixal<br>
      Segunda a sábado, das 09h às 13h e das 15h às 19h.<br>
      Domingos e feriados: encerrado.
    </td></tr></table>
    <p style="margin:24px 0 0;font-size:14px;line-height:1.5;">Se preferir, ligue-nos:<br>
      <a href="tel:+351212588975" style="font-size:17px;font-weight:600;color:#282B80;text-decoration:none;">212 588 975</a><br>
      <span style="font-size:12px;color:#474747;">(Custo de chamada para rede fixa nacional)</span></p>
    <p style="margin:24px 0 0;"><a href="https://www.google.com/maps/dir/?api=1&amp;destination=Galerias%20Impacto%2C%20Rua%20Cidade%20de%20Louren%C3%A7o%20Marques%209%2C%202855-134%20Corroios%2C%20Seixal" style="display:inline-block;padding:12px 20px;border:1.5px solid #282B80;border-radius:6px;color:#282B80;font-weight:600;text-decoration:none;">Como chegar</a></p>
  </td></tr>
  <tr><td style="border-top:1px solid #DBDBDB;padding:20px 32px;font-size:12px;line-height:1.5;color:#474747;">
    Recebeu este email porque fez um pedido em galeriasimpacto.com. Se não foi o próprio, pode ignorá-lo. Para nos responder, basta responder a este email.
  </td></tr>
</table>
</td></tr></table>
</body></html>
```

### Texto simples

```
Olá {{ String($('Webhook').item.json.body.nome || '').trim().split(/\s+/)[0].replace(/[^\p{L}' -]/gu, '').slice(0, 30) }},

Obrigado! Recebemos o seu pedido.
Responderemos às suas mensagens com a maior brevidade possível.

Enquanto espera, visite-nos!
Rua Cidade Lourenço Marques, nº 9 · Quinta de São Nicolau · 2855-134 Corroios, Seixal
Segunda a sábado, das 09h às 13h e das 15h às 19h.
Domingos e feriados: encerrado.

Se preferir, ligue-nos: 212 588 975 (Custo de chamada para rede fixa nacional)
Como chegar: https://www.google.com/maps/dir/?api=1&destination=Galerias%20Impacto%2C%20Rua%20Cidade%20de%20Louren%C3%A7o%20Marques%209%2C%202855-134%20Corroios%2C%20Seixal

Recebeu este email porque fez um pedido em galeriasimpacto.com. Se não foi o próprio, pode ignorá-lo. Para nos responder, basta responder a este email.
```

## Nó 3 · IF "Lead para o Go Data?" (D-088)

Os pedidos marcados como possível spam não criam lead no LT Go Data (chegam na mesma ao email da loja).

- **Onde:** entre "Contar o pedido" e "Lead no LT Go Data".
- **Condição** (boolean, is false): `{{ $('Pedido do site').item.json.body.possivelSpam === true }}`
- **Ligações:** *true* (não é spam) → "Lead no LT Go Data" → "Email para a loja"; *false* (possível spam) → "Email para a loja" diretamente.
- O "Email para a loja" e o "Enviar confirmação?" leem tudo de `$('Preparar email e lead')`, por isso funcionam pelos dois caminhos.

## Morada, horário e telefone

São cópias de `src/data/loja.ts` e do horário do painel (`src/conteudo/textos.json`). Se a loja mudar o horário no painel, mudar também aqui.

## Teste

Enviar um pedido no site de testes com um email próprio e o nome "TESTE". Tem de chegar o email à loja e a confirmação ao email de teste. Depois, apagar a lead no Go Data.
