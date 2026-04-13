// --------------------- Tipi per i dati che arrivano dal server ------------------
// Per l'Opera
export interface InfoOpera { id: number; nome: string; valore: string; ordine: number }
export interface Domanda { id: number; testo: string; risposta: string }
export interface Opera {
  id: number
  titolo: string
  sottotitolo: string | null
  immagine: string
  descrizione: string
  qr_slug: string
  mappa_x: number | null
  mappa_y: number | null
  info: InfoOpera[]
  domande: Domanda[]
}

// Per Attività
export interface Attivita {
  id: number
  titolo: string
  quando: string
  target: string
  descrizione: string
  ordine: number
}

// Per l'hero
export interface Hero {
  id: number
  titolo: string
  sottotitolo: string
  immagine: string
  testo_bottone: string
  descrizione: string
}

// Per la card orario e le righe orario dentro 
export interface CardOrario { id: number; titolo: string; ordine: number; righe: RigaOrario[] }
export interface RigaOrario { id: number; nome: string; fascia_oraria: string; ordine: number }

// Per le info della chiesa nel footer
export interface InfoChiesa {
  id: number
  nome: string
  indirizzo: string
  telefono: string
  anno_inaugurazione: string
  stile: string
  provincia: string
}

// Per gli orari di apertura nel footer
export interface OrarioApertura { id: number; giorno: string; ore: string }

// Per titoli, sottotitoli e descrizioni delle pagine Chiesa e Attività
export interface PaginaChiesa { id: number; titolo: string; sottotitolo: string; descrizione: string }
export interface PaginaAttivita { id: number; titolo: string; sottotitolo: string }

// -------------------- Funzioni per chiamare le API del server --------------------
// Indirizzo del server
const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3001"

// Lista di tutte le opere
export async function fetchOpere(): Promise<Opera[]> {
  const res = await fetch(`${BASE}/api/opere`)
  return res.json()
}

// Pagina della singola opera
export async function fetchOpera(slug: string): Promise<Opera | null> {
  const res = await fetch(`${BASE}/api/opere/${slug}`)
  if (!res.ok) return null
  return res.json()
}

// Lista di tutte le attività
export async function fetchAttivita(): Promise<Attivita[]> {
  const res = await fetch(`${BASE}/api/attivita`)
  return res.json()
}

// Contenuto hero
export async function fetchHero(): Promise<Hero | null> {
  const res = await fetch(`${BASE}/api/hero`)
  return res.json()
}

// Informazioni orari colonna sinistra
export async function fetchOrari(): Promise<CardOrario[]> {
  const res = await fetch(`${BASE}/api/orari`)
  return res.json()
}

// Informazioni sulla chiesa footer
export async function fetchInfoChiesa(): Promise<InfoChiesa | null> {
  const res = await fetch(`${BASE}/api/info-chiesa`)
  return res.json()
}

// Informazioni orari footer
export async function fetchOrariApertura(): Promise<OrarioApertura[]> {
  const res = await fetch(`${BASE}/api/orari-apertura`)
  return res.json()
}

// Titolo, sottotitolo e descrizione della pagina Chiesa
export async function fetchPaginaChiesa(): Promise<PaginaChiesa | null> {
  const res = await fetch(`${BASE}/api/pagina-chiesa`)
  return res.json()
}

// Titolo e sottotitolo della pagina Attività
export async function fetchPaginaAttivita(): Promise<PaginaAttivita | null> {
  const res = await fetch(`${BASE}/api/pagina-attivita`)
  return res.json()
}

// Estrae un valore dall'array info di un'opera (es. getInfo(opera, "Autore"))
export function getInfo(opera: Opera, nome: string): string {
  return opera.info.find(i => i.nome === nome)?.valore ?? ""
}

// -------------------- Tipo per i dati di input opera --------------------
export interface OperaInput {
  titolo: string
  sottotitolo: string | null
  immagine: string
  descrizione: string
  qr_slug: string
  mappa_x: number | null
  mappa_y: number | null
  info: { nome: string; valore: string }[]
}

// -------------------- Funzioni di scrittura (admin) --------------------
// Login amministratore
// Ritorna 'ok', 'credenziali' (401) o 'errore' (rete/server)
export async function loginAdmin(username: string, password: string): Promise<'ok' | 'credenziali' | 'errore'> {
  try {
    const res = await fetch(`${BASE}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
    if (res.ok) return 'ok'
    if (res.status === 401) return 'credenziali'
    return 'errore'
  } catch {
    return 'errore'
  }
}

// Elimina un'opera per id
export async function eliminaOpera(id: number): Promise<void> {
  await fetch(`${BASE}/api/opere/${id}`, { method: 'DELETE' })
}

// Crea una nuova opera
export async function creaOpera(dati: OperaInput): Promise<Opera> {
  const res = await fetch(`${BASE}/api/opere`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

// Modifica un'opera esistente
export async function modificaOpera(id: number, dati: OperaInput): Promise<Opera> {
  const res = await fetch(`${BASE}/api/opere/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

// Modifica il contenuto testuale della pagina Chiesa
export async function modificaChiesa(id: number, dati: { titolo: string; sottotitolo: string; descrizione: string }): Promise<PaginaChiesa> {
  const res = await fetch(`${BASE}/api/pagina-chiesa/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

// Modifica il contenuto testuale della pagina Attività
export async function modificaPaginaAttivita(id: number, dati: { titolo: string; sottotitolo: string }): Promise<PaginaAttivita> {
  const res = await fetch(`${BASE}/api/pagina-attivita/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

// Modifica l'hero della home
export async function modificaHero(id: number, dati: { titolo: string; sottotitolo: string; immagine: string; testo_bottone: string; descrizione: string }): Promise<Hero> {
  const res = await fetch(`${BASE}/api/hero/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

// -------------------- Tipo per i dati di input attività --------------------
export interface AttivitaInput {
  titolo: string
  quando: string
  target: string
  descrizione: string
  ordine: number
}

// Elimina un'attività per id
export async function eliminaAttivita(id: number): Promise<void> {
  await fetch(`${BASE}/api/attivita/${id}`, { method: 'DELETE' })
}

// Crea una nuova attività
export async function creaAttivita(dati: AttivitaInput): Promise<Attivita> {
  const res = await fetch(`${BASE}/api/attivita`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

// Modifica un'attività esistente
export async function modificaAttivita(id: number, dati: AttivitaInput): Promise<Attivita> {
  const res = await fetch(`${BASE}/api/attivita/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

// -------------------- Orari CRUD (admin) --------------------
export async function creaCardOrario(dati: { titolo: string; ordine: number }): Promise<CardOrario> {
  const res = await fetch(`${BASE}/api/card-orario`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

export async function modificaCardOrario(id: number, dati: { titolo: string }): Promise<CardOrario> {
  const res = await fetch(`${BASE}/api/card-orario/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

export async function eliminaCardOrario(id: number): Promise<void> {
  await fetch(`${BASE}/api/card-orario/${id}`, { method: 'DELETE' })
}

export async function creaRigaOrario(dati: { card_id: number; nome: string; fascia_oraria: string; ordine: number }): Promise<RigaOrario> {
  const res = await fetch(`${BASE}/api/riga-orario`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

export async function modificaRigaOrario(id: number, dati: { nome: string; fascia_oraria: string }): Promise<RigaOrario> {
  const res = await fetch(`${BASE}/api/riga-orario/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

export async function eliminaRigaOrario(id: number): Promise<void> {
  await fetch(`${BASE}/api/riga-orario/${id}`, { method: 'DELETE' })
}
