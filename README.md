# Template sito parrocchiale

Sito web per la gestione e la consultazione delle informazioni parrocchiali. Include un'area pubblica per i visitatori e un'area amministrativa protetta da login.

## Stack

| Livello | Tecnologia |
|---|---|
| Frontend | React + TypeScript + Vite + Tiptap |
| Backend | Node.js + Express 5 |
| ORM | Prisma |
| Database | PostgreSQL |
| Email | Resend |
| Chatbot | Groq |

---

## Struttura del repository

```
/               → Frontend (React/Vite)
/server         → Backend (Express/Prisma)
/server/prisma  → Schema DB e seed
/public/img     → Immagini caricate dall'admin (devono persistere in produzione)
```

---

## Avvio in locale

### 1. Frontend

```bash
npm install
npm run dev
```

Gira su `http://localhost:5173`.

### 2. Backend

```bash
cd server
npm install
```

Crea il file `server/.env` con le variabili elencate nella sezione successiva, poi:

```bash
npx prisma migrate deploy
npm run seed
npm run dev
```

Gira su `http://localhost:3001`.

---

## Variabili d'ambiente (`server/.env`)

```env
DATABASE_URL=postgresql://utente:password@host:5432/nomedb

RESEND_API_KEY=re_...
GROQ_API_KEY=gsk_...

FRONTEND_URL=https://dominio-del-sito.it
```

- `DATABASE_URL` — stringa di connessione PostgreSQL
- `RESEND_API_KEY` — chiave API Resend per l'invio email (usato per il reset password)
- `GROQ_API_KEY` — chiave API Groq per il chatbot. Il modello usato è configurabile in `server/index.ts` (variabile `model` nella chiamata `groq.chat.completions.create`). Account gratuito su [console.groq.com](https://console.groq.com).
- `FRONTEND_URL` — URL pubblico del sito, usato nei link delle email di reset password. In locale può essere omessa (default: `http://localhost:5173`)

---

## Configurazione email

Le email di recupero password vengono inviate tramite **Resend**. Per configurarle:

1. Creare un account su [resend.com](https://resend.com) e ottenere una `RESEND_API_KEY`
2. Impostare l'**email del destinatario** (il parroco) durante il primo accesso amministratore — viene salvata nel profilo admin e usata come indirizzo di recupero password. L'email è modificabile in qualsiasi momento 
accedendo all'area personale.
3. Impostare l'**indirizzo mittente** (`from`) in `server/index.ts` alla riga della chiamata `resend.emails.send`:

```ts
from: "noreply@dominio-parrocchia.it",  // sostituire con l'indirizzo reale
```

> **Nota**: senza un dominio verificato su Resend, l'indirizzo mittente predefinito è `onboarding@resend.dev`, che funziona solo per inviare email all'account proprietario della chiave API (utile in fase di test/demo).

---

## Primo accesso amministratore

Al primo avvio (dopo il seed), l'account admin non ha password. Per accedere:

1. Aprire il sito e cliccare su **Accesso amministratori**
2. Inserire username `admin` e lasciare il campo password **vuoto**
3. Il sistema mostra il form per impostare la password definitiva e l'email di recupero

La password deve avere almeno 8 caratteri, una lettera maiuscola, un numero e un simbolo.

---

## Build per produzione

```bash
# Frontend — da eseguire nella root del progetto
npm run build
# Produce la cartella dist/
```

```bash
# Backend — avvia il server che serve sia le API che i file di dist/
cd server
npm run dev
```

In produzione il server Express gestisce tutto: risponde alle chiamate API e serve i file statici del frontend compilato.

> **Nota**: la cartella `public/img/` contiene le immagini caricate dall'admin e deve persistere tra un deploy e l'altro. In Docker configurare un volume su questa cartella.
