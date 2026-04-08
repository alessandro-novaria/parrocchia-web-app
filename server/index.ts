import "dotenv/config";
import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcrypt";

// -------------------- SETUP --------------------

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const app = express();
const PORT = 3001;

app.use(cors());         // permette richieste dal frontend (localhost:5173)
app.use(express.json()); // permette di leggere il body delle richieste in JSON

// -------------------- ROUTE GET --------------------

// Hero della home
app.get("/api/hero", async (req, res) => {
  const hero = await prisma.hero.findFirst();
  res.json(hero);
});

// Info della chiesa (per il footer)
app.get("/api/info-chiesa", async (req, res) => {
  const info = await prisma.infoChiesa.findFirst();
  res.json(info);
});

// Orari di apertura (tabella nel footer)
app.get("/api/orari-apertura", async (req, res) => {
  const orari = await prisma.orarioApertura.findMany();
  res.json(orari);
});

// Card orari con le righe dentro (orari messe, confessioni, ecc.)
app.get("/api/orari", async (req, res) => {
  const cards = await prisma.cardOrario.findMany({
    orderBy: { ordine: "asc" },
    include: {
      righe: { orderBy: { ordine: "asc" } },
    },
  });
  res.json(cards);
});

// Contenuto testuale della pagina Chiesa
app.get("/api/pagina-chiesa", async (req, res) => {
  const pagina = await prisma.paginaChiesa.findFirst();
  res.json(pagina);
});

// Contenuto testuale della pagina Attività
app.get("/api/pagina-attivita", async (req, res) => {
  const pagina = await prisma.paginaAttivita.findFirst();
  res.json(pagina);
});

// Lista di tutte le opere (con info e domande)
app.get("/api/opere", async (req, res) => {
  const opere = await prisma.opera.findMany({
    include: {
      info: { orderBy: { ordine: "asc" } },
      domande: true,
    },
  });
  res.json(opere);
});

// Singola opera per slug (con info e domande) — usata dalla pagina opera e dal QR
app.get("/api/opere/:slug", async (req, res) => {
  const opera = await prisma.opera.findUnique({
    where: { qr_slug: req.params.slug },
    include: {
      info: { orderBy: { ordine: "asc" } },
      domande: true,
    },
  });
  if (!opera) {
    res.status(404).json({ errore: "Opera non trovata" });
    return;
  }
  res.json(opera);
});

// Lista di tutte le attività
app.get("/api/attivita", async (req, res) => {
  const attivita = await prisma.attivita.findMany({
    orderBy: { ordine: "asc" },
  });
  res.json(attivita);
});

// -------------------- ROUTE POST --------------------

// Login amministratore
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;

  const utente = await prisma.utente.findUnique({ where: { username } });
  if (!utente) {
    res.status(401).json({ errore: "Credenziali non valide" });
    return;
  }

  const passwordCorretta = await bcrypt.compare(password, utente.password_hash);
  if (!passwordCorretta) {
    res.status(401).json({ errore: "Credenziali non valide" });
    return;
  }

  res.json({ ok: true, username: utente.username });
});

// -------------------- AVVIO --------------------

app.listen(PORT, () => {
  console.log(`Server avviato su http://localhost:${PORT}`);
});
