import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcrypt";
import { Resend } from "resend";

// Inizializzo resend e creo l'oggetto Groq
const resend = new Resend(process.env.RESEND_API_KEY);
const Groq = require("groq-sdk");
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:5173";
function passwordValida(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[!@#$%^&*()\-_=+[\]{}|;:,.<>?/\\~`'"^]/.test(password)
  );
}

//* ----------------------------------------------------------------------------------------------------
//* SETUP PRISMA 
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

// Creo il server Express e la porta di ascolto
const app = express();
const PORT = 3001;

/* Configuro multer per salvare immagini in public/img con un nome univoco e lo
salvo in upload che uso nella route di post per caricare le immagini */
const storage = multer.diskStorage({
  destination: path.join(__dirname, "../public/img"),
  filename: (_req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

/* Cancella un file dato il suo percorso 
 (usato quando per rimuovere sul disco la vecchia immagine con un nuovo inserimento) */
function cancellaFile(percorso: string | null | undefined) {
  if (!percorso) return;
  fs.unlink(path.join(__dirname, "../public", percorso), () => { });
}

// Permetto le richieste del frontend col backend e di leggere il body
app.use(cors());
app.use(express.json());

//* ----------------------------------------------------------------------------------------------------
//* GET: fetch (per leggere) pagine, opere, attività, orari o info chiesa
// GET Hero
app.get("/api/hero", async (req, res) => {
  const hero = await prisma.hero.findFirst();
  res.json(hero);
});

// GET info chiesa (footer)
app.get("/api/info-chiesa", async (req, res) => {
  const info = await prisma.infoChiesa.findFirst();
  res.json(info);
});

// GET orari apertura (footer)
app.get("/api/orari-apertura", async (req, res) => {
  const orari = await prisma.orarioApertura.findMany({ orderBy: { id: 'asc' } });
  res.json(orari);
});

// GET loghi (chiesa, diocesi e favicon)
app.get("/api/loghi", async (_req, res) => {
  const loghi = await prisma.logo.findMany();
  res.json({
    chiesa: loghi.find((l) => l.tipo === "chiesa") ?? null,
    diocesi: loghi.find((l) => l.tipo === "diocesi") ?? null,
    favicon: loghi.find((l) => l.tipo === "favicon") ?? null,
  });
});

// GET contenuto testuale della pagina Chiesa
app.get("/api/pagina-chiesa", async (req, res) => {
  const pagina = await prisma.paginaChiesa.findFirst();
  res.json(pagina);
});

// GET contenuto testuale della pagina Attività
app.get("/api/pagina-attivita", async (req, res) => {
  const pagina = await prisma.paginaAttivita.findFirst();
  res.json(pagina);
});

// GET card Opere in Chiesa
app.get("/api/opere", async (req, res) => {
  const opere = await prisma.opera.findMany({
    orderBy: { ordine: "asc" },
    include: {
      info: { orderBy: { ordine: "asc" } },
      domande: true,
    },
  });

  res.json(opere);
});

// GET singola opera tramite slug (con info e domande) 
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

// GET card attività nella pagina Attività
app.get("/api/attivita", async (req, res) => {
  const attivita = await prisma.attivita.findMany({ orderBy: { ordine: "asc" } });
  res.json(attivita);
});

// GET singola attività tramite slug
app.get("/api/attivita/:slug", async (req, res) => {
  const attivita = await prisma.attivita.findFirst({ where: { slug: req.params.slug } });
  if (!attivita) { res.status(404).json({ errore: "Attività non trovata" }); return; }
  res.json(attivita);
});

// * ----------------------------------------------------------------------------------------------------
// * PUT: per modificare pagine, opere o card orario esistenti
// PUT pagina Chiesa
app.put("/api/pagina-chiesa/:id", async (req, res) => {
  const id = Number(req.params.id)
  const { titolo, sottotitolo, descrizione } = req.body
  const pagina = await prisma.paginaChiesa.update({
    where: { id },
    data: { titolo, sottotitolo, descrizione }
  })
  res.json(pagina)
})

// PUT pagina Attività
app.put("/api/pagina-attivita/:id", async (req, res) => {
  const id = Number(req.params.id)
  const { titolo, sottotitolo, descrizione } = req.body
  const pagina = await prisma.paginaAttivita.update({
    where: { id },
    data: { titolo, sottotitolo, descrizione }
  })
  res.json(pagina)
})

// PUT Hero
app.put("/api/hero/:id", async (req, res) => {
  const id = Number(req.params.id)
  const { titolo, sottotitolo, immagine, testo_bottone, descrizione } = req.body
  const vecchio = await prisma.hero.findUnique({ where: { id }, select: { immagine: true } })
  if (vecchio?.immagine && immagine && vecchio.immagine !== immagine) cancellaFile(vecchio.immagine)
  const hero = await prisma.hero.update({
    where: { id },
    data: { titolo, sottotitolo, immagine, testo_bottone, descrizione }
  })
  res.json(hero)
})

// PATCH riordine attività
app.patch("/api/attivita/ordine", async (req, res) => {
  const ordini: { id: number; ordine: number }[] = req.body
  await prisma.$transaction(
    ordini.map(({ id, ordine }) => prisma.attivita.update({ where: { id }, data: { ordine } }))
  )
  res.json({ ok: true })
})

// PATCH riordine opere (non PUT perchè aggiormno solo il campo ordine, non tutta l'opera)
app.patch("/api/opere/ordine", async (req, res) => {
  // Array di ordini dove ogni elemento ha id opera e ordine
  const ordini: { id: number; ordine: number }[] = req.body

  // Transazione atomica su db per aggiornare tutte le nuove posizioni delle opere dall'array di "ordini"
  await prisma.$transaction(
    ordini.map(({ id, ordine }) => prisma.opera.update({ where: { id }, data: { ordine } }))
  )
  res.json({ ok: true })
})

// PUT opera esistente
app.put("/api/opere/:id", async (req, res) => {
  const id = Number(req.params.id)
  const { titolo, sottotitolo, immagine, descrizione, qr_slug, mappa_x, mappa_y, info, domande } = req.body

  const vecchia = await prisma.opera.findUnique({ where: { id }, select: { immagine: true } })
  if (vecchia?.immagine && immagine && vecchia.immagine !== immagine) cancellaFile(vecchia.immagine)

  // Cancello le info e le domande vecchie e le ricreo
  await prisma.infoOpera.deleteMany({ where: { opera_id: id } })
  await prisma.domanda.deleteMany({ where: { opera_id: id } })

  const opera = await prisma.opera.update({
    where: { id },
    data: {
      titolo, sottotitolo, immagine, descrizione, qr_slug, mappa_x, mappa_y,
      info: {
        create: (info ?? []).map((r: { nome: string; valore: string }, i: number) => ({
          nome: r.nome, valore: r.valore, ordine: i
        }))
      },
      domande: {
        create: (domande ?? []).filter((t: string) => t.trim()).map((testo: string) => ({ testo, risposta: "" }))
      }
    },
    include: { info: { orderBy: { ordine: "asc" } }, domande: true }
  })
  res.json(opera)
})

// PUT card Attività
app.put("/api/attivita/:id", async (req, res) => {
  const id = Number(req.params.id)
  const { slug, titolo, durata, per_chi, immagine, immagine_sfondo, sfondo, descrizione, ordine } = req.body
  const vecchia = await prisma.attivita.findUnique({ where: { id }, select: { immagine: true, immagine_sfondo: true } })
  if (vecchia?.immagine && immagine && vecchia.immagine !== immagine) cancellaFile(vecchia.immagine)
  if (vecchia?.immagine_sfondo && immagine_sfondo && vecchia.immagine_sfondo !== immagine_sfondo) cancellaFile(vecchia.immagine_sfondo)
  const attivita = await prisma.attivita.update({
    where: { id },
    data: { slug, titolo, durata, per_chi, immagine, immagine_sfondo, sfondo, descrizione, ordine }
  })
  res.json(attivita)
})

// * ----------------------------------------------------------------------------------------------------
// * POST: per creare nuove attività, opere o card orario
// POST card Attività
app.post("/api/attivita", async (req, res) => {
  const { slug, titolo, durata, per_chi, immagine, immagine_sfondo, sfondo, descrizione } = req.body
  const count = await prisma.attivita.count()
  const attivita = await prisma.attivita.create({
    data: { slug, titolo, durata, per_chi, immagine, immagine_sfondo, sfondo, descrizione, ordine: count }
  })
  res.json(attivita)
})


// POST opera
app.post("/api/opere", async (req, res) => {
  const { titolo, sottotitolo, immagine, descrizione, qr_slug, mappa_x, mappa_y, info, domande } = req.body
  const count = await prisma.opera.count()
  const opera = await prisma.opera.create({
    data: {
      titolo, sottotitolo, immagine, descrizione, qr_slug, mappa_x, mappa_y, ordine: count,
      info: {
        create: (info ?? []).map((r: { nome: string; valore: string }, i: number) => ({
          nome: r.nome, valore: r.valore, ordine: i
        }))
      },
      domande: {
        create: (domande ?? []).filter((t: string) => t.trim()).map((testo: string) => ({ testo, risposta: "" }))
      }
    },
    include: { info: { orderBy: { ordine: "asc" } }, domande: true }
  })
  res.json(opera)
})

// POST immagine opera chiamando upload (variabile multer)
app.post("/api/upload", upload.single("immagine"), (req, res) => {
  if (!req.file) {
    res.status(400).json({ errore: "Nessun file ricevuto" });
    return;
  }
  res.json({ path: `/img/${req.file.filename}` });
});

// POST logo (crea o aggiorna per tipo: chiesa | diocesi | favicon)
app.post("/api/loghi/:tipo", upload.single("file"), async (req, res) => {
  const tipo = req.params.tipo as string;

  if (!["chiesa", "diocesi", "favicon"].includes(tipo)) {
    res.status(400).json({ errore: "Tipo non valido" });
    return;
  }

  const nome = (req.body.nome as string) || null;
  const dimensione = req.body.dimensione ? Number(req.body.dimensione) : null;
  const dimensione_nome = req.body.dimensione_nome ? Number(req.body.dimensione_nome) : null;
  const percorso = req.file ? "/img/" + req.file.filename : undefined;

  try {
    const esistente = await prisma.logo.findUnique({ where: { tipo } });
    if (esistente?.percorso && percorso) cancellaFile(esistente.percorso);
    let logo;

    if (esistente) {
      logo = await prisma.logo.update({
        where: { tipo },
        data: { nome, dimensione, dimensione_nome, ...(percorso !== undefined && { percorso }) },
      });
    }
    else {
      logo = await prisma.logo.create({
        data: { tipo, percorso: percorso ?? "", nome, dimensione, dimensione_nome },
      });
    }
    res.json(logo);
  }
  catch (err) {
    console.error("Errore salvataggio logo:", err);
    res.status(503).json({ errore: "Errore del server" });
  }
});

// * ----------------------------------------------------------------------------------------------------
// * DELETE: per cancellare attività, opere o card orario
// DELETE card Attività
app.delete("/api/attivita/:id", async (req, res) => {
  const id = Number(req.params.id)
  const attivita = await prisma.attivita.findUnique({ where: { id }, select: { immagine: true, immagine_sfondo: true } })
  cancellaFile(attivita?.immagine)
  cancellaFile(attivita?.immagine_sfondo)
  await prisma.attivita.delete({ where: { id } })
  res.json({ ok: true })
})

// DELETE opera
app.delete("/api/opere/:id", async (req, res) => {
  const id = Number(req.params.id)
  const opera = await prisma.opera.findUnique({ where: { id }, select: { immagine: true } })
  cancellaFile(opera?.immagine)
  await prisma.opera.delete({ where: { id } })
  res.json({ ok: true })
})

// DELETE logo (elimina dal DB e dal disco)
app.delete("/api/loghi/:tipo", async (req, res) => {
  const tipo = req.params.tipo;
  if (!["chiesa", "diocesi", "favicon"].includes(tipo)) {
    res.status(400).json({ errore: "Tipo non valido" });
    return;
  }

  try {
    const esistente = await prisma.logo.findUnique({ where: { tipo } });
    if (!esistente) {
      res.json({ ok: true });
      return;
    }
    cancellaFile(esistente.percorso);
    await prisma.logo.delete({ where: { tipo } });
    res.json({ ok: true });
  }
  catch (err) {
    console.error("Errore eliminazione logo:", err);
    res.status(500).json({ errore: "Errore del server" });
  }
});

// * ----------------------------------------------------------------------------------------------------
// * CRUD card orario e righe che la compongono
// CRUD card orario
app.post("/api/card-orario", async (req, res) => {
  const { titolo, ordine } = req.body
  const card = await prisma.cardOrario.create({
    data: { titolo, ordine },
    include: { righe: { orderBy: { ordine: 'asc' } } }
  })
  res.json(card)
})

app.get("/api/orari", async (req, res) => {
  const cards = await prisma.cardOrario.findMany({
    orderBy: { ordine: "asc" },
    include: {
      righe: { orderBy: { ordine: "asc" } },
    },
  });

  res.json(cards);
});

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

// CRUD righe orario che compongono la card orario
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

//* ----------------------------------------------------------------------------------------------------
//* Login amministratore
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const utente = await prisma.utente.findUnique({ where: { username } });
    if (!utente) {
      res.status(401).json({ errore: "Username non valido" });
      return;
    }

    if (!utente.password_hash) {
      if (password === '') {
        res.json({ primoAccesso: true });
      } else {
        res.status(401).json({ errore: "Username o password errati" });
      }
      return;
    }

    const passwordCorretta = await bcrypt.compare(password, utente.password_hash);
    if (!passwordCorretta) {
      res.status(401).json({ errore: "Username o password errati" });
      return;
    }

    res.json({ ok: true, username: utente.username });
  }
  catch (err) {
    console.error("Errore login:", err);
    res.status(503).json({ errore: "Errore del server, riprova" });
  }
});

//* ----------------------------------------------------------------------------------------------------
//* Primo accesso — imposta la password iniziale (usato quando password_hash è '' o NULL)
app.post("/api/primo-accesso", async (req, res) => {
  const { nuovaPassword, email } = req.body;

  if (!nuovaPassword || !passwordValida(nuovaPassword)) {
    res.status(400).json({ errore: "password_debole" });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    res.status(400).json({ errore: "email_non_valida" });
    return;
  }

  try {
    const utenti = await prisma.utente.findMany();
    const utente = utenti[0];
    if (!utente) {
      res.status(404).json({ errore: "Utente non trovato" });
      return;
    }

    if (utente.password_hash) {
      res.status(403).json({ errore: "Non autorizzato" });
      return;
    }

    const nuovoHash = await bcrypt.hash(nuovaPassword.trim(), 10);
    await prisma.utente.update({ where: { id: utente.id }, data: { password_hash: nuovoHash, email } });
    res.json({ ok: true, username: utente.username });
  }
  catch (err) {
    console.error("Errore primo accesso:", err);
    res.status(500).json({ errore: "Errore del server" });
  }
});

//* ----------------------------------------------------------------------------------------------------
//* MODIFICHE AREA PERSONALE

// GET per ricavare le info admin (username e email)
app.get("/api/admin-info", async (_req, res) => {
  try {
    const utenti = await prisma.utente.findMany();
    const utente = utenti[0];
    if (!utente) {
      res.status(404).json({ errore: "Nessun utente trovato" });
      return;
    }

    res.json({ username: utente.username, email: utente.email });
  }
  catch (err) {
    console.error("Errore admin-info:", err);
    res.status(503).json({ errore: "Errore del server" });
  }
});

// PUT per cambiare username
app.put("/api/credenziali/username", async (req, res) => {
  const { nuovoUsername, passwordAttuale } = req.body;
  try {
    const utenti = await prisma.utente.findMany();
    const utente = utenti[0];
    if (!utente) {
      res.status(404).json({ errore: "Nessun utente trovato" });
      return;
    }

    const ok = await bcrypt.compare(passwordAttuale, utente.password_hash);
    if (!ok) {
      res.status(401).json({ errore: "Password errata" });
      return;
    }

    await prisma.utente.update({ where: { id: utente.id }, data: { username: nuovoUsername.trim() } });
    res.json({ ok: true });
  }
  catch (err) {
    console.error("Errore cambia username:", err);
    res.status(503).json({ errore: "Errore del server" });
  }
});

// PUT per cambiare email
app.put("/api/credenziali/email", async (req, res) => {
  const { nuovaEmail, passwordAttuale } = req.body;
  try {
    const utenti = await prisma.utente.findMany();
    const utente = utenti[0];
    if (!utente) {
      res.status(404).json({ errore: "Nessun utente trovato" });
      return;
    }

    const ok = await bcrypt.compare(passwordAttuale, utente.password_hash);
    if (!ok) {
      res.status(401).json({ errore: "Password errata" });
      return;
    }

    await prisma.utente.update({ where: { id: utente.id }, data: { email: nuovaEmail.trim() } });
    res.json({ ok: true });
  }
  catch (err) {
    console.error("Errore cambia email:", err);
    res.status(503).json({ errore: "Errore del server" });
  }
});

// PUT per cambiare password
app.put("/api/credenziali/password", async (req, res) => {
  const { vecchiaPassword, nuovaPassword, confermaPassword } = req.body;

  if (nuovaPassword !== confermaPassword) {
    res.status(400).json({ errore: "Le nuove password non coincidono" });
    return;
  }
  if (!nuovaPassword || !passwordValida(nuovaPassword)) {
    res.status(400).json({ errore: "password_debole" });
    return;
  }
  try {
    const utenti = await prisma.utente.findMany();
    const utente = utenti[0];
    if (!utente) {
      res.status(404).json({ errore: "Nessun utente trovato" });
      return;
    }

    const ok = await bcrypt.compare(vecchiaPassword, utente.password_hash);
    if (!ok) {
      res.status(401).json({ errore: "Password errata" });
      return;
    }

    const nuovoHash = await bcrypt.hash(nuovaPassword.trim(), 10);
    await prisma.utente.update({ where: { id: utente.id }, data: { password_hash: nuovoHash } });
    res.json({ ok: true });
  }
  catch (err) {
    console.error("Errore cambia password:", err);
    res.status(503).json({ errore: "Errore del server" });
  }
});

// PUT info chiesa (footer)
app.put("/api/info-chiesa/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { nome, indirizzo, telefono, anno_inaugurazione, stile, provincia, latitudine, longitudine } = req.body;
  try {
    const aggiornata = await prisma.infoChiesa.update({
      where: { id },
      data: { nome, indirizzo, telefono, anno_inaugurazione, stile, provincia, latitudine, longitudine },
    });
    res.json(aggiornata);
  }
  catch (err) {
    console.error("Errore modifica info chiesa:", err);
    res.status(503).json({ errore: "Errore del server" });
  }
});

// POST planimetria (carica o aggiorna: file SVG + dimensione + orientamento)
app.post("/api/planimetria", upload.single("file"), async (req, res) => {
  try {
    const info = await prisma.infoChiesa.findFirst();
    if (!info) { res.status(404).json({ errore: "Nessun record trovato" }); return; }

    const dimensione = req.body.dimensione ? Number(req.body.dimensione) : null;
    const orizzontale = req.body.orizzontale === "true";

    let planimetria_path = info.planimetria_path;
    if (req.file) {
      if (info.planimetria_path)
        cancellaFile(info.planimetria_path);
      planimetria_path = "/img/" + req.file.filename;
    }

    const aggiornata = await prisma.infoChiesa.update({
      where: { id: info.id },
      data: { planimetria_path, planimetria_dimensione: dimensione, planimetria_orizzontale: orizzontale },
    });
    res.json(aggiornata);
  } catch (err) {
    console.error("Errore salvataggio planimetria:", err);
    res.status(503).json({ errore: "Errore del server" });
  }
});

// DELETE planimetria (rimuove file e dati dal DB)
app.delete("/api/planimetria", async (_req, res) => {
  try {
    const info = await prisma.infoChiesa.findFirst();
    if (!info) {
      res.status(404).json({ errore: "Non trovato" });
      return;
    }

    if (info.planimetria_path)
      cancellaFile(info.planimetria_path);

    const aggiornata = await prisma.infoChiesa.update({
      where: { id: info.id },
      data: { planimetria_path: null, planimetria_dimensione: null, planimetria_orizzontale: false },
    });
    res.json(aggiornata);
  }
  catch (err) {
    console.error("Errore rimozione planimetria:", err);
    res.status(503).json({ errore: "Errore del server" });
  }
});

// PUT orari apertura (footer)
app.put("/api/orari-apertura", async (req, res) => {
  const orari: { id: number; ore: string }[] = req.body;

  try {
    await Promise.all(
      orari.map(({ id, ore }) =>
        prisma.orarioApertura.update({ where: { id }, data: { ore } })
      )
    );

    const aggiornati = await prisma.orarioApertura.findMany({ orderBy: { id: 'asc' } });
    res.json(aggiornati);
  }
  catch (err) {
    console.error("Errore modifica orari apertura:", err);
    res.status(503).json({ errore: "Errore del server" });
  }
});

// * ----------------------------------------------------------------------------------------------------
// * RESET PASSWORD 

// VERIFICA: verifico la validità del token (se esiste, non usato, non scaduto)
app.get("/api/reset-password/verifica", async (req, res) => {
  const token = req.query.token as string;
  if (!token) {
    res.status(400).json({ errore: "token_non_valido" });
    return;
  }
  try {
    const risultato = await prisma.$queryRaw<{ scadenza: Date; usato: boolean }[]>`
      SELECT scadenza, usato FROM "ResetToken" WHERE token = ${token} LIMIT 1
    `;
    if (risultato.length === 0) {
      res.status(400).json({ errore: "token_non_valido" });
      return;
    }
    const rt = risultato[0];

    if (rt.usato) {
      res.status(400).json({ errore: "token_non_valido" });
      return;
    }


    if (new Date() > new Date(rt.scadenza)) {
      res.status(400).json({ errore: "scaduto" });
      return;
    }


    res.json({ ok: true });
  }
  catch (err) {
    console.error("Errore verifica token:", err);
    res.status(500).json({ errore: "Errore del server" });
  }
});

// RICHIESTA: invio email con il link composto dal token per il reset
app.post("/api/reset-password/richiedi", async (req, res) => {
  const { email } = req.body;
  try {
    const risultato = await prisma.$queryRaw<{ id: number }[]>`
      SELECT id FROM "Utente" WHERE email = ${email} LIMIT 1
    `;
    if (risultato.length === 0) {
      // Non rivelo se l'email esiste o meno
      res.json({ ok: true });
      return;
    }
    const utente = risultato[0];
    const token = crypto.randomBytes(32).toString("hex");
    const scadenza = new Date(Date.now() + 15 * 60 * 1000); // 15 minuti

    await prisma.$executeRaw`
      INSERT INTO "ResetToken" (token, scadenza, usato, utente_id)
      VALUES (${token}, ${scadenza}, false, ${utente.id})
    `;

    const link = `${FRONTEND_URL}/reset-password?token=${token}`;
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: email,
      subject: "Recupero password — Parrocchia",
      html: `
        <p>Hai richiesto il recupero della password.</p>
        <p>Clicca il link qui sotto per impostare una nuova password. Il link scade tra 15 minuti.</p>
        <p><a href="${link}">${link}</a></p>
        <p>Se non hai richiesto tu il recupero, ignora questa mail.</p>
      `,
    });

    res.json({ ok: true });
  }
  catch (err) {
    console.error("Errore reset password richiedi:", err);
    res.status(500).json({ errore: "Errore del server" });
  }
});

// CONFERMA: verifico il token e aggiorno la password se tutto è valido
app.post("/api/reset-password/conferma", async (req, res) => {
  const { token, nuovaPassword } = req.body;
  if (!token || !nuovaPassword || !passwordValida(nuovaPassword)) {
    res.status(400).json({ errore: "Dati non validi" });
    return;
  }
  try {
    const risultato = await prisma.$queryRaw<{ id: number; scadenza: Date; usato: boolean; utente_id: number }[]>`
      SELECT id, scadenza, usato, utente_id FROM "ResetToken" WHERE token = ${token} LIMIT 1
    `;

    if (risultato.length === 0) {
      res.status(400).json({ errore: "token_non_valido" });
      return;
    }
    const rt = risultato[0];

    if (rt.usato) {
      res.status(400).json({ errore: "token_non_valido" });
      return;
    }

    if (new Date() > new Date(rt.scadenza)) {
      res.status(400).json({ errore: "scaduto" });
      return;
    }

    const nuovoHash = await bcrypt.hash(nuovaPassword.trim(), 10);
    await prisma.$executeRaw`UPDATE "Utente" SET password_hash = ${nuovoHash} WHERE id = ${rt.utente_id}`;
    await prisma.$executeRaw`UPDATE "ResetToken" SET usato = true WHERE id = ${rt.id}`;

    res.json({ ok: true });
  }
  catch (err) {
    console.error("Errore reset password conferma:", err);
    res.status(500).json({ errore: "Errore del server" });
  }
});

// * ----------------------------------------------------------------------------------------------------
// * CHATBOT AI
app.post("/api/chat", async (req, res) => {
  try {
    // Estraggo messaggio, cronologia e slug opera/attività (se presenti) dal body della richiesta
    const { messaggio, history = [], slugOpera, slugAttivita } = req.body as {
      messaggio: string;
      history: { role: "user" | "model"; text: string }[];
      slugOpera?: string;
      slugAttivita?: string;
    };

    if (!messaggio?.trim()) {
      res.status(400).json({ errore: "Messaggio vuoto" });
      return;
    }

    // Leggo tutto il contenuto del sito dal DB
    const [info, opere, attivita, orari, orariApertura] = await Promise.all([
      prisma.infoChiesa.findFirst(),
      prisma.opera.findMany({ orderBy: { ordine: "asc" }, include: { info: true } }),
      prisma.attivita.findMany({ orderBy: { ordine: "asc" } }),
      prisma.cardOrario.findMany({ include: { righe: { orderBy: { ordine: "asc" } } } }),
      prisma.orarioApertura.findMany(),
    ]);

    // Per l'opera corrente passo la descrizione completa, per le altre solo il titolo
    const operaCorrente = opere.find(op => op.qr_slug === slugOpera);
    const attivitaCorrente = attivita.find(a => a.slug === slugAttivita);

    const sezioneOpere = opere.map(op => {
      if (op.qr_slug === slugOpera) {
        const dettagli = op.info.map(i => `  ${i.nome}: ${i.valore}`).join("\n");
        return `${op.titolo}${op.sottotitolo ? ` — ${op.sottotitolo}` : ""} [SEI QUI]\n${op.descrizione}${dettagli ? `\n${dettagli}` : ""}`;
      }
      return `- ${op.titolo}`;
    }).join("\n");

    const sezioneAttivita = attivita.map(a => {
      if (a.slug === slugAttivita) {
        return `${a.titolo}${a.durata ? ` (${a.durata})` : ""}${a.per_chi ? `, per: ${a.per_chi}` : ""} [SEI QUI]\n${a.descrizione}`;
      }
      return `- ${a.titolo}`;
    }).join("\n");

    // Costruisco il contesto testuale
    const contesto = `
Sei una guida turistica virtuale della chiesa "${info?.nome ?? "questa chiesa"}".
Rispondi nella lingua della domanda, in modo breve e colloquiale, come in una conversazione naturale.
Non usare grassetto, corsivo, elenchi puntati o qualsiasi altra formattazione markdown: solo testo semplice.
Usa ESCLUSIVAMENTE le informazioni fornite qui sotto. Se l'utente chiede qualcosa che non è presente in queste
informazioni, scusati cordialmente e spiega con parole tue — ogni volta in modo leggermente diverso, mai con
una frase fissa — che puoi aiutarlo solo con ciò che riguarda la chiesa e le opere al suo interno.
Puoi citare il nome della chiesa. Non usare mai le tue conoscenze generali o esterne, nemmeno se sei
sicuro della risposta.
Delle opere conosci solo i titoli (elencati sotto), a meno che l'utente non si trovi fisicamente davanti
a un'opera specifica (indicata con [SEI QUI]), nel qual caso ne conosci tutti i dettagli.
Delle attività conosci solo i titoli, a meno che l'utente non stia consultando una specifica attività
(indicata con [SEI QUI]), nel qual caso ne conosci tutti i dettagli.
Se l'utente chiede informazioni approfondite su un'opera o un'attività di cui conosci solo il titolo,
non inventare nulla: invitalo a visitare quella sezione del sito. Usa frasi come
"Per saperne di più vai su Chiesa → [titolo opera]" oppure "Trovi tutti i dettagli nella sezione Attività → [titolo attività]".
${operaCorrente ? `L'utente si trova davanti a: ${operaCorrente.titolo}.` : ""}
${attivitaCorrente ? `L'utente sta consultando l'attività: ${attivitaCorrente.titolo}.` : ""}

=== INFORMAZIONI CHIESA ===
Nome: ${info?.nome ?? "-"}
Indirizzo: ${info?.indirizzo ?? "-"}
Telefono: ${info?.telefono ?? "-"}
Anno inaugurazione: ${info?.anno_inaugurazione ?? "-"}
Stile: ${info?.stile ?? "-"}
Provincia: ${info?.provincia ?? "-"}

=== ORARI MESSE E SACRAMENTI ===
${orari.map(c => `${c.titolo}:\n${c.righe.map(r => `  ${r.nome}: ${r.fascia_oraria}`).join("\n")}`).join("\n\n")}

=== ORARI DI APERTURA ===
${orariApertura.map(o => `  ${o.giorno}: ${o.ore}`).join("\n")}

=== OPERE D'ARTE E LUOGHI (${opere.length} in totale) ===
${sezioneOpere}

=== ATTIVITÀ E INIZIATIVE (${attivita.length} in totale) ===
${sezioneAttivita}
`.trim();

    const messaggiGroq = [
      { role: "system", content: contesto },
      ...history.map(m => ({ role: m.role === "user" ? "user" : "assistant", content: m.text })),
      { role: "user", content: messaggio },
    ];

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: messaggiGroq,
    });

    const risposta = completion.choices[0]?.message?.content ?? "Nessuna risposta disponibile.";
    res.json({ risposta });
  } catch (err) {
    console.error("Errore chatbot:", err);
    res.status(500).json({ errore: "Errore del server" });
  }
});

// * ----------------------------------------------------------------------------------------------------
// * FILE STATICI
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

app.get('/{*any}', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

// * ----------------------------------------------------------------------------------------------------
// * AVVIO
app.listen(PORT, () => {
  console.log(`Server avviato su http://localhost:${PORT}`);
});
