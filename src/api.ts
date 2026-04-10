// Tipi che corrispondono esattamente ai dati che arrivano dal server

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

export interface Attivita {
  id: number
  titolo: string
  quando: string
  target: string
  descrizione: string
  ordine: number
}

export interface RigaOrario { id: number; nome: string; fascia_oraria: string; ordine: number }
export interface CardOrario { id: number; titolo: string; ordine: number; righe: RigaOrario[] }

export interface Hero {
  id: number
  titolo: string
  sottotitolo: string
  immagine: string
  testo_bottone: string
}

export interface InfoChiesa {
  id: number
  nome: string
  indirizzo: string
  telefono: string
  anno_inaugurazione: string
  stile: string
  provincia: string
}

export interface OrarioApertura { id: number; giorno: string; ore: string }

const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3001"

export async function fetchOpere(): Promise<Opera[]> {
  const res = await fetch(`${BASE}/api/opere`)
  return res.json()
}

export async function fetchOpera(slug: string): Promise<Opera | null> {
  const res = await fetch(`${BASE}/api/opere/${slug}`)
  if (!res.ok) return null
  return res.json()
}

export async function fetchAttivita(): Promise<Attivita[]> {
  const res = await fetch(`${BASE}/api/attivita`)
  return res.json()
}

export async function fetchHero(): Promise<Hero | null> {
  const res = await fetch(`${BASE}/api/hero`)
  return res.json()
}

export async function fetchOrari(): Promise<CardOrario[]> {
  const res = await fetch(`${BASE}/api/orari`)
  return res.json()
}

export async function fetchInfoChiesa(): Promise<InfoChiesa | null> {
  const res = await fetch(`${BASE}/api/info-chiesa`)
  return res.json()
}

export async function fetchOrariApertura(): Promise<OrarioApertura[]> {
  const res = await fetch(`${BASE}/api/orari-apertura`)
  return res.json()
}

export interface PaginaChiesa { id: number; titolo: string; sottotitolo: string; descrizione: string }
export interface PaginaAttivita { id: number; titolo: string; sottotitolo: string }

export async function fetchPaginaChiesa(): Promise<PaginaChiesa | null> {
  const res = await fetch(`${BASE}/api/pagina-chiesa`)
  return res.json()
}

export async function fetchPaginaAttivita(): Promise<PaginaAttivita | null> {
  const res = await fetch(`${BASE}/api/pagina-attivita`)
  return res.json()
}

// Estrae un valore dall'array info di un'opera (es. getInfo(opera, "Autore"))
export function getInfo(opera: Opera, nome: string): string {
  return opera.info.find(i => i.nome === nome)?.valore ?? ""
}
