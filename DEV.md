# Guia de desenvolvimento

## Rodar local

```
npm install
node scripts/set-env.js
npx ng serve
```

Abre em `http://localhost:4205`. O `set-env.js` gera `src/environments/environment.ts` a partir do `.env` (ver abaixo); basta repetir quando o `.env` mudar.

## Variáveis de ambiente

O `.env` na raiz guarda as credenciais do Firebase e do EmailJS e fica fora do Git. O modelo é o `.env.example`.

`npm start` e `npm run build` já executam o `scripts/set-env.js` antes (hooks `prestart` e `prebuild`).

Em produção (Railway), as mesmas variáveis ficam em Settings → Variables:

- `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_MESSAGING_SENDER_ID`, `FIREBASE_APP_ID`, `FIREBASE_MEASUREMENT_ID`
- `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`

## Testar no celular (túnel Cloudflare)

Pré-requisito: `cloudflared` (`winget install --id Cloudflare.cloudflared`).

**Terminal 1, servidor do Angular:**

```
npx ng serve --host 0.0.0.0 --port 4205 --allowed-hosts=all
```

- `--host 0.0.0.0` aceita conexões de qualquer IP
- `--allowed-hosts=all` libera a checagem de host, necessária para o túnel

**Terminal 2, túnel (depois que o servidor subir):**

```
cloudflared tunnel --url http://localhost:4205
```

O terminal 2 mostra uma URL pública temporária (ex.: `https://xyz.trycloudflare.com`). Abra no celular; alterações no código aparecem lá automaticamente.

- A URL muda a cada execução e deixa de funcionar com `Ctrl+C`.
- A mensagem vermelha "Cannot determine default origin certificate path" é normal nesse tipo de túnel.
- Se a porta 4205 estiver ocupada, o Angular sugere outra; use a mesma no `--url`.

## Build de produção local

```
npm run build
node server.js
```

Abre em `http://localhost:8080`. Serve para validar CSP, headers de segurança e o bundle final antes do deploy.

## Regras de commit

- **Nunca** incluir co-autor (`Co-Authored-By`) em commits ou PRs.
