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
| Chatbot | Groq (LLaMA) |

---

## Struttura del repository

```
/               → Frontend (React/Vite)
/server         → Backend (Express/Prisma)
/server/prisma  → Schema DB e seed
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

FIRST_ACCESS_PASSWORD=Admin@2024!
```

- `DATABASE_URL` — stringa di connessione PostgreSQL
- `RESEND_API_KEY` — chiave API Resend per l'invio email (usato per il reset password in caso di password dimenticata)
- `GROQ_API_KEY` — chiave API Groq per il chatbot (prima versione)
---

## Primo accesso amministratore

Al primo avvio (dopo il seed), l'account admin non ha password. Per accedere:

1. Aprire il sito e cliccare su **Accesso amministratori**
2. Inserire username `admin` e lasciare il campo password **vuoto**
3. Il sistema mostra il form per impostare la password definitiva

La password deve avere almeno 8 caratteri, una lettera maiuscola, un numero e un simbolo.

---

## Build per produzione

```bash
# Frontend
npm run build
# Produce la cartella dist/

# Backend: il server Express serve anche i file statici di dist/
cd server
node index.ts
```
