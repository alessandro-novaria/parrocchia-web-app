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
- `RESEND_API_KEY` — chiave API Resend per l'invio email (usato per il reset password - vedere sezione *Configurazione Resend*)
- `GROQ_API_KEY` — chiave API Groq per il chatbot (vedere sezione *Configurazione Groq*)
- `FRONTEND_URL` — URL pubblico del sito, usato nei link delle email di reset password. In locale può essere omessa (default: `http://localhost:5173`)

---

## Configurazione Resend 

Le email di recupero password vengono inviate tramite **Resend**. Per configurarle:

1. Creare un account su [resend.com](https://resend.com) e ottenere una `RESEND_API_KEY`
2. Impostare l'**email del destinatario** (il parroco) durante il primo accesso amministratore — viene salvata nel profilo admin e usata come indirizzo di recupero password. L'email è modificabile in qualsiasi momento 
accedendo all'area personale.
3. *(Opzionale)* Impostare un **indirizzo mittente personalizzato** (`from`) in `server/index.ts` alla riga della chiamata `resend.emails.send`, dopo aver verificato un dominio su Resend:

```ts
from: "noreply@dominio-parrocchia.it",  // sostituire con l'indirizzo reale
```

> **Nota**: questo passaggio è facoltativo. Senza un dominio verificato, le email vengono inviate dal mittente predefinito `onboarding@resend.dev` — funziona correttamente anche in produzione, poiché l'email di recupero password è destinata esclusivamente all'amministratore del sito, non ai visitatori. La verifica del dominio serve solo per mostrare un indirizzo mittente personalizzato (es. `noreply@parrocchia.it`).

---

## Configurazione Groq

Il chatbot AI usa **Groq** come provider LLM. Per configurarlo:

1. Creare un account su [console.groq.com](https://console.groq.com) (piano gratuito disponibile)
2. Dalla console, generare una **API Key** nella sezione *API Keys*
3. Inserire la chiave nel file `server/.env` come `GROQ_API_KEY=gsk_...`

> **Nota**: i modelli Groq possono essere deprecati nel tempo. Groq notifica le deprecazioni tramite email all'account proprietario della chiave API. Il modello attualmente configurato si trova in `server/index.ts`, nel campo `model` della chiamata `groq.chat.completions.create` a riga 920. Prima di avviare il progetto verificare che sia ancora disponibile consultando la lista modelli aggiornata e sostituirlo se necessario.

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
