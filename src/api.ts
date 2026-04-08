// Tipi che corrispondono esattamente ai dati che arrivano dal server

export interface InfoOpera {
  id: number
  nome: string
  valore: string
  ordine: number
}

export interface Domanda {
  id: number
  testo: string
  risposta: string
}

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

const BASE = "http://localhost:3001"

export async function fetchOpere(): Promise<Opera[]> {
  const res = await fetch(`${BASE}/api/opere`)
  return res.json()
}

export async function fetchAttivita(): Promise<Attivita[]> {
  const res = await fetch(`${BASE}/api/attivita`)
  return res.json()
}

// Estrae un valore dall'array info di un'opera (es. getInfo(opera, "Autore"))
export function getInfo(opera: Opera, nome: string): string {
  return opera.info.find(i => i.nome === nome)?.valore ?? ""
}
