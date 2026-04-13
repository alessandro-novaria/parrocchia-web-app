import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcrypt";

// -------------------- SETUP --------------------
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

// Creo il server Express
const app = express();
const PORT = 3001;

// Configurazione multer: salva le immagini caricate in public/img/
const storage = multer.diskStorage({
  destination: path.join(__dirname, "../public/img"),
  filename: (_req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// Permetto le richieste del frontend col backend e di leggere il body
app.use(cors());
app.use(express.json());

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

// -------------------- ROUTE PUT --------------------
// Modifica il contenuto della pagina Chiesa
app.put("/api/pagina-chiesa/:id", async (req, res) => {
  const id = Number(req.params.id)
  const { titolo, sottotitolo, descrizione } = req.body
  const pagina = await prisma.paginaChiesa.update({
    where: { id },
    data: { titolo, sottotitolo, descrizione }
  })
  res.json(pagina)
})

// Modifica il contenuto della pagina Attività
app.put("/api/pagina-attivita/:id", async (req, res) => {
  const id = Number(req.params.id)
  const { titolo, sottotitolo } = req.body
  const pagina = await prisma.paginaAttivita.update({
    where: { id },
    data: { titolo, sottotitolo }
  })
  res.json(pagina)
})

// Modifica l'hero della home
app.put("/api/hero/:id", async (req, res) => {
  const id = Number(req.params.id)
  const { titolo, sottotitolo, immagine, testo_bottone, descrizione } = req.body
  const hero = await prisma.hero.update({
    where: { id },
    data: { titolo, sottotitolo, immagine, testo_bottone, descrizione }
  })
  res.json(hero)
})

// Modifica un'attività esistente
app.put("/api/attivita/:id", async (req, res) => {
  const id = Number(req.params.id)
  const { titolo, quando, target, descrizione, ordine } = req.body
  const attivita = await prisma.attivita.update({
    where: { id },
    data: { titolo, quando, target, descrizione, ordine }
  })
  res.json(attivita)
})

// -------------------- ROUTE POST --------------------
// Crea una nuova attività
app.post("/api/attivita", async (req, res) => {
  const { titolo, quando, target, descrizione, ordine } = req.body
  const attivita = await prisma.attivita.create({
    data: { titolo, quando, target, descrizione, ordine }
  })
  res.json(attivita)
})

// Login amministratore
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const utente = await prisma.utente.findUnique({ where: { username } });
    if (!utente) {
      res.status(401).json({ errore: "Username non valido" });
      return;
    }

    const passwordCorretta = await bcrypt.compare(password, utente.password_hash);
    if (!passwordCorretta) {
      res.status(401).json({ errore: "Password errata" });
      return;
    }

    res.json({ ok: true, username: utente.username });
  } catch (err) {
    console.error("Errore login:", err);
    res.status(503).json({ errore: "Errore del server, riprova" });
  }
});

// Upload immagine opera
app.post("/api/upload", upload.single("immagine"), (req, res) => {
  if (!req.file) {
    res.status(400).json({ errore: "Nessun file ricevuto" });
    return;
  }
  res.json({ path: `/img/${req.file.filename}` });
});

// Elimina un'attività
app.delete("/api/attivita/:id", async (req, res) => {
  await prisma.attivita.delete({ where: { id: Number(req.params.id) } })
  res.json({ ok: true })
})

// Elimina un'opera
app.delete("/api/opere/:id", async (req, res) => {
  await prisma.opera.delete({ where: { id: Number(req.params.id) } })
  res.json({ ok: true })
})

// Crea una nuova opera
app.post("/api/opere", async (req, res) => {
  const { titolo, sottotitolo, immagine, descrizione, qr_slug, mappa_x, mappa_y, info } = req.body
  const opera = await prisma.opera.create({
    data: {
      titolo, sottotitolo, immagine, descrizione, qr_slug, mappa_x, mappa_y,
      info: {
        create: (info ?? []).map((r: { nome: string; valore: string }, i: number) => ({
          nome: r.nome, valore: r.valore, ordine: i
        }))
      }
    },
    include: { info: { orderBy: { ordine: "asc" } }, domande: true }
  })
  res.json(opera)
})

// Modifica un'opera esistente
app.put("/api/opere/:id", async (req, res) => {
  const id = Number(req.params.id)
  const { titolo, sottotitolo, immagine, descrizione, qr_slug, mappa_x, mappa_y, info } = req.body

  // Cancello le info vecchie e le ricreo
  await prisma.infoOpera.deleteMany({ where: { opera_id: id } })

  const opera = await prisma.opera.update({
    where: { id },
    data: {
      titolo, sottotitolo, immagine, descrizione, qr_slug, mappa_x, mappa_y,
      info: {
        create: (info ?? []).map((r: { nome: string; valore: string }, i: number) => ({
          nome: r.nome, valore: r.valore, ordine: i
        }))
      }
    },
    include: { info: { orderBy: { ordine: "asc" } }, domande: true }
  })
  res.json(opera)
})

// -------------------- ROUTE CARD ORARIO --------------------
app.post("/api/card-orario", async (req, res) => {
  const { titolo, ordine } = req.body
  const card = await prisma.cardOrario.create({
    data: { titolo, ordine },
    include: { righe: { orderBy: { ordine: 'asc' } } }
  })
  res.json(card)
})

app.put("/api/card-orario/:id", async (req, res) => {
  const id = Number(req.params.id)
  const { titolo } = req.body
  const card = await prisma.cardOrario.update({
    where: { id },
    data: { titolo },
    include: { righe: { orderBy: { ordine: 'asc' } } }
  })
  res.json(card)
})

app.delete("/api/card-orario/:id", async (req, res) => {
  await prisma.cardOrario.delete({ where: { id: Number(req.params.id) } })
  res.json({ ok: true })
})

// -------------------- ROUTE RIGA ORARIO --------------------
app.post("/api/riga-orario", async (req, res) => {
  const { card_id, nome, fascia_oraria, ordine } = req.body
  const riga = await prisma.rigaOrario.create({
    data: { card_id, nome, fascia_oraria, ordine }
  })
  res.json(riga)
})

app.put("/api/riga-orario/:id", async (req, res) => {
  const id = Number(req.params.id)
  const { nome, fascia_oraria } = req.body
  const riga = await prisma.rigaOrario.update({
    where: { id },
    data: { nome, fascia_oraria }
  })
  res.json(riga)
})

app.delete("/api/riga-orario/:id", async (req, res) => {
  await prisma.rigaOrario.delete({ where: { id: Number(req.params.id) } })
  res.json({ ok: true })
})

// -------------------- AVVIO --------------------
app.listen(PORT, () => {
  console.log(`Server avviato su http://localhost:${PORT}`);
});
