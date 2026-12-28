# Portfólio de Julio Bacoli

Site pessoal com projetos selecionados e formulário de contato: [juliobacoli.com.br](https://juliobacoli.com.br/).

- Português e inglês
- Modo claro e escuro
- Contato gravado no Firestore e avisado por e-mail (EmailJS)

## Tecnologias

Angular 21, SCSS, ngx-translate, Firebase (Firestore) e EmailJS. Em produção, um servidor Express (`server.js`) entrega o build com os headers de segurança, no Railway.

## Começar

Requer Node 24 e um `.env` na raiz, preenchido a partir do `.env.example`.

```bash
npm install
node scripts/set-env.js
npx ng serve
```

Abre em `http://localhost:4205`.

## Comandos

| Comando | O que faz |
|---|---|
| `npx ng serve` | Servidor de desenvolvimento |
| `npm run build` | Build de produção em `dist/` |
| `npm start` | Serve o build pronto em `http://localhost:8080` |
| `npm test` | Testes (Vitest) |
| `npm run lint` | ESLint |

## Onde fica cada coisa

| Caminho | Conteúdo |
|---|---|
| `src/app/services/projects.ts` | Lista de projetos |
| `public/assets/i18n/` | Textos em português e inglês |
| `src/styles.scss` | Cores dos dois temas e estilos comuns |
| `src/app/sections/` | Abertura, projetos e contato |
| `src/app/services/contact.ts` | Envio do formulário |

Teste no celular, variáveis de ambiente e regras de commit: [DEV.md](DEV.md).
