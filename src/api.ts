//* ----------------------------------------------------------------------------------------------------
//* Interface delle tabelle nel database
// Per riceve l'Opera (Opera, InfoOpera e Domande) dal server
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
  ordine: number
  info: InfoOpera[]
  domande: Domanda[]
}

// Per mandare l'opera al server durante la creazione/modifica di un'opera
export interface OperaInput {
  titolo: string
  sottotitolo: string | null
  immagine: string
  descrizione: string
  qr_slug: string
  mappa_x: number | null
  mappa_y: number | null
  info: { nome: string; valore: string }[]
  domande: string[]
}

// Per ricevere le attività dal server
export interface Attivita {
  id: number
  slug: string | null
  titolo: string
  durata: string
  per_chi: string
  immagine: string | null
  immagine_sfondo: string | null
  sfondo: string | null
  descrizione: string
  ordine: number
}

// Per mandare l'attività al server durante la creazione/modifica di un'attività
export interface AttivitaInput {
  slug: string
  titolo: string
  durata: string
  per_chi: string
  immagine: string | null
  immagine_sfondo: string | null
  sfondo: string | null
  descrizione: string
  ordine: number
}

// Per l'Hero
export interface Hero {
  id: number
  titolo: string
  sottotitolo: string
  immagine: string
  testo_bottone: string
  descrizione: string
}

// Per la card orario e le righe orario dentro che la compongono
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
  latitudine: number | null
  longitudine: number | null
  planimetria_path: string | null
  planimetria_dimensione: number | null
  planimetria_orizzontale: boolean
}

// Per gli orari di apertura nel footer
export interface OrarioApertura { id: number; giorno: string; ore: string }

// Per i loghi (navbar chiesa e footer diocesi)
export interface Logo { id: number; tipo: string; percorso: string; nome: string | null; dimensione: number | null; dimensione_nome: number | null }

// Per i contenuti testuali delle pagine Chiesa e Attività
export interface PaginaChiesa { id: number; titolo: string; sottotitolo: string; descrizione: string }
export interface PaginaAttivita { id: number; titolo: string; sottotitolo: string; descrizione: string }

// Per la posizione in cooridnate della chiesa
export interface RisultatoCerca { lat: number; lon: number; nome: string }

// Per il Chatbot AI
export interface MessaggioChat { role: 'user' | 'model'; text: string }

//* ----------------------------------------------------------------------------------------------------
//* Funzioni per interagire con l'API 

//* FETCH (lettura dati)
// Indirizzo del server
const BASE = import.meta.env.VITE_API_URL ?? ""

// Fetch di tutte le card Opere
export async function fetchOpere(): Promise<Opera[]> {
  const res = await fetch(`${BASE}/api/opere`)
  return res.json()
}

// Fetch singola opera
export async function fetchOpera(slug: string): Promise<Opera | null> {
  const res = await fetch(`${BASE}/api/opere/${slug}`)

  if (!res.ok) return null

  return res.json()
}

// Fetch di tutte le attività
export async function fetchAttivita(): Promise<Attivita[]> {
  const res = await fetch(`${BASE}/api/attivita`)
  return res.json()
}

// Fetch singola attività tramite slug
export async function fetchAttivitaSingola(slug: string): Promise<Attivita | null> {
  const res = await fetch(`${BASE}/api/attivita/${slug}`)
  if (!res.ok) return null
  return res.json()
}

// Fetch Hero
export async function fetchHero(): Promise<Hero | null> {
  const res = await fetch(`${BASE}/api/hero`)
  return res.json()
}

// Fetch card orari con relative righe
export async function fetchOrari(): Promise<CardOrario[]> {
  const res = await fetch(`${BASE}/api/orari`)
  return res.json()
}

// Fetch informazioni sulla chiesa nel footer
export async function fetchInfoChiesa(): Promise<InfoChiesa | null> {
  const res = await fetch(`${BASE}/api/info-chiesa`)
  return res.json()
}

// Fetch orari di apertura nel footer
export async function fetchOrariApertura(): Promise<OrarioApertura[]> {
  const res = await fetch(`${BASE}/api/orari-apertura`)
  return res.json()
}

// Fetch contenuti testuali della pagina Chiesa
export async function fetchPaginaChiesa(): Promise<PaginaChiesa | null> {
  const res = await fetch(`${BASE}/api/pagina-chiesa`)
  return res.json()
}

// Fetch contenuti testuali della pagina Attività
export async function fetchPaginaAttivita(): Promise<PaginaAttivita | null> {
  const res = await fetch(`${BASE}/api/pagina-attivita`)
  return res.json()
}

// Fetch loghi (chiesa e diocesi)
export async function fetchLoghi(): Promise<{ chiesa: Logo | null; diocesi: Logo | null; favicon: Logo | null }> {
  const res = await fetch(`${BASE}/api/loghi`)
  return res.json()
}

// Funzione per ottenere le info del riquadro di un opera
export function getInfo(opera: Opera, nome: string): string {
  return opera.info.find(i => i.nome === nome)?.valore ?? ""
}

//* ----------------------------------------------------------------------------------------------------
//* PUT (modifiche dati esistenti)
// Modifica un'opera esistente
export async function modificaOpera(id: number, dati: OperaInput): Promise<Opera> {
  const res = await fetch(`${BASE}/api/opere/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

// Modifica un'attività esistente
export async function modificaAttivita(id: number, dati: Omit<AttivitaInput, 'ordine'> & { ordine?: number }): Promise<Attivita> {
  const res = await fetch(`${BASE}/api/attivita/${id}`, {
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
export async function modificaPaginaAttivita(id: number, dati: { titolo: string; sottotitolo: string; descrizione: string }): Promise<PaginaAttivita> {
  const res = await fetch(`${BASE}/api/pagina-attivita/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

// PATCH riordine opere (non PUT perchè aggiormno solo il campo ordine, non tutta l'opera)
export async function riordinaOpere(ordini: { id: number; ordine: number }[]): Promise<void> {
  await fetch(`${BASE}/api/opere/ordine`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ordini)
  })
}

// PATCH riordine attività
export async function riordinaAttivita(ordini: { id: number; ordine: number }[]): Promise<void> {
  await fetch(`${BASE}/api/attivita/ordine`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ordini)
  })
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

type DatiInfoChiesa = Pick<InfoChiesa, 'nome' | 'indirizzo' | 'telefono' | 'anno_inaugurazione' | 'stile' | 'provincia' | 'latitudine' | 'longitudine'>

// Modifica informazioni sulla chiesa nel footer
export async function modificaInfoChiesa(id: number, dati: DatiInfoChiesa): Promise<InfoChiesa> {
  const res = await fetch(`${BASE}/api/info-chiesa/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati),
  })
  if (!res.ok) throw new Error('Errore server')
  return res.json()
}

// Salva solo le coordinate della chiesa (lat/lon) senza toccare gli altri campi
export async function aggiornaPosizione(id: number, latitudine: number, longitudine: number): Promise<InfoChiesa> {
  const attuale = await fetchInfoChiesa()
  if (!attuale) throw new Error('InfoChiesa non trovata')
  return modificaInfoChiesa(id, { ...attuale, latitudine, longitudine })
}

// Cerca coordinate tramite Nominatim (OpenStreetMap) — nessuna API key richiesta
export async function cercaCoordinate(indirizzo: string): Promise<RisultatoCerca[]> {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(indirizzo)}&format=json&limit=5&addressdetails=1`
  const res = await fetch(url, { headers: { 'Accept-Language': 'it', 'User-Agent': 'ChurchWebApp/1.0' } })
  const dati = await res.json()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return dati.map((r: any) => {
    const a = r.address ?? {}
    const via = a.road ? (a.house_number ? `${a.road} ${a.house_number}` : a.road) : null
    const comune = a.city || a.town || a.village || a.municipality || null
    const provincia = a.state_district || a.county || null
    const nome = [via, comune, provincia].filter(Boolean).join(', ') || r.display_name
    return {
      lat: parseFloat(r.lat),
      lon: parseFloat(r.lon),
      nome,
    }
  })
}

// Modifica orari di apertura nel footer
export async function modificaOrariApertura(orari: { id: number; ore: string }[]): Promise<OrarioApertura[]> {
  const res = await fetch(`${BASE}/api/orari-apertura`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orari),
  })
  return res.json()
}

//* ----------------------------------------------------------------------------------------------------
//* POST (creazione nuovi dati)
// Crea una nuova opera
export async function creaOpera(dati: OperaInput): Promise<Opera> {
  const res = await fetch(`${BASE}/api/opere`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

// Crea una nuova attività
export async function creaAttivita(dati: Omit<AttivitaInput, 'ordine'>): Promise<Attivita> {
  const res = await fetch(`${BASE}/api/attivita`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dati)
  })
  return res.json()
}

// Carica un nuovo logo
export async function uploadLogo(tipo: 'chiesa' | 'diocesi' | 'favicon', file: File | null, nome: string, dimensione: number | null, dimensione_nome: number | null): Promise<Logo> {
  const fd = new FormData()

  if (file) fd.append('file', file)
  fd.append('nome', nome)

  if (dimensione !== null) fd.append('dimensione', String(dimensione))

  if (dimensione_nome !== null) fd.append('dimensione_nome', String(dimensione_nome))

  const res = await fetch(`${BASE}/api/loghi/${tipo}`, {
    method: 'POST', body: fd
  })
  return res.json()
}

// Carica o aggiorna la planimetria (file SVG opzionale + dimensione + orientamento)
export async function uploadPlanimetria(file: File | null, dimensione: number | null, orizzontale: boolean): Promise<InfoChiesa> {
  const fd = new FormData()
  if (file) fd.append('file', file)
  if (dimensione != null) fd.append('dimensione', String(dimensione))
  fd.append('orizzontale', String(orizzontale))
  const res = await fetch(`${BASE}/api/planimetria`, { method: 'POST', body: fd })
  if (!res.ok) throw new Error('Errore server')
  return res.json()
}

//* ----------------------------------------------------------------------------------------------------
//* DELETE (eliminazione dati)
// Elimina un'opera per id
export async function eliminaOpera(id: number): Promise<void> {
  await fetch(`${BASE}/api/opere/${id}`, { method: 'DELETE' })
}

// Elimina un'attività per id
export async function eliminaAttivita(id: number): Promise<void> {
  await fetch(`${BASE}/api/attivita/${id}`, { method: 'DELETE' })
}

// Elimina un logo (chiesa, diocesi o favicon)
export async function eliminaLogo(tipo: 'chiesa' | 'diocesi' | 'favicon'): Promise<void> {
  await fetch(`${BASE}/api/loghi/${tipo}`, { method: 'DELETE' })
}

// Rimuove la planimetria
export async function eliminaPlanimetria(): Promise<InfoChiesa> {
  const res = await fetch(`${BASE}/api/planimetria`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Errore server')
  return res.json()
}

//* ----------------------------------------------------------------------------------------------------
//* CRUD per card orari e le righe che li compongono (card orario)
// CRUD per le card orario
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

// CRUD per le righe orario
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

//* ----------------------------------------------------------------------------------------------------
//* Login 
// POST per il login amministratore 
export async function loginAdmin(username: string, password: string): Promise<'ok' | 'primo_accesso' | 'credenziali' | 'errore'> {
  try {
    const res = await fetch(`${BASE}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })

    if (res.ok) {
      const body = await res.json()
      if (body.primoAccesso) return 'primo_accesso'
      return 'ok'
    }

    if (res.status === 401) return 'credenziali'

    return 'errore'
  }
  catch {
    return 'errore'
  }
}

// POST per impostare la prima password al primo accesso
export async function impostaPrimaPassword(nuovaPassword: string, email: string): Promise<'ok' | 'troppo_corta' | 'errore'> {
  try {
    const res = await fetch(`${BASE}/api/primo-accesso`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nuovaPassword, email })
    })
    if (res.ok)
      return 'ok'

    const body = await res.json()
    if (body.errore?.includes('6 caratteri'))
      return 'troppo_corta'

    return 'errore'
  }
  catch {
    return 'errore'
  }
}

//* ----------------------------------------------------------------------------------------------------
//* Funzioni area personale admin
type EsitoCredenziali = 'ok' | 'password_errata' | 'errore'

// Fetch info admin
export async function fetchAdminInfo(): Promise<{ username: string; email: string }> {
  const res = await fetch(`${BASE}/api/admin-info`)
  return res.json()
}

// PUT username (cambio username)
export async function cambiaUsername(nuovoUsername: string, passwordAttuale: string): Promise<EsitoCredenziali> {
  try {
    const res = await fetch(`${BASE}/api/credenziali/username`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nuovoUsername, passwordAttuale })
    })

    if (res.ok) return 'ok'

    if (res.status === 401) return 'password_errata'

    return 'errore'
  }
  catch {
    return 'errore'
  }
}

// PUT email (cambio email)
export async function cambiaEmail(nuovaEmail: string, passwordAttuale: string): Promise<EsitoCredenziali> {
  try {
    const res = await fetch(`${BASE}/api/credenziali/email`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nuovaEmail, passwordAttuale })
    })

    if (res.ok) return 'ok'

    if (res.status === 401) return 'password_errata'

    return 'errore'
  }
  catch {
    return 'errore'
  }
}

// PUT per cambiare la password dall'area personale admin
export async function cambiaPassword(vecchiaPassword: string, nuovaPassword: string, confermaPassword: string): Promise<EsitoCredenziali | 'non_coincidono'> {
  try {
    const res = await fetch(`${BASE}/api/credenziali/password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vecchiaPassword, nuovaPassword, confermaPassword })
    })

    if (res.ok)
      return 'ok'

    if (res.status === 401)
      return 'password_errata'

    if (res.status === 400)
      return 'non_coincidono'

    return 'errore'
  }
  catch {
    return 'errore'
  }
}

//* ----------------------------------------------------------------------------------------------------
//* RESET PASSOWRD DIMENTICATA

// GET per verificare la validità del token (se esiste, non usato, non scaduto)
export async function verificaTokenReset(token: string): Promise<'valido' | 'token_non_valido' | 'scaduto' | 'errore'> {
  try {
    const res = await fetch(`${BASE}/api/reset-password/verifica?token=${token}`)
    if (res.ok)
      return 'valido'

    const body = await res.json()
    if (body.errore === 'scaduto')
      return 'scaduto'

    if (body.errore === 'token_non_valido')
      return 'token_non_valido'

    return 'errore'
  }
  catch {
    return 'errore'
  }
}

// POST per la richiesta di reset passowrd inserendo l'email
export async function richiestaResetPassword(email: string): Promise<void> {
  await fetch(`${BASE}/api/reset-password/richiedi`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  })
}

// POST per confermare il reset password con token e nuova password
export async function confermaResetPassword(token: string, nuovaPassword: string): Promise<'ok' | 'token_non_valido' | 'scaduto' | 'errore'> {
  try {
    const res = await fetch(`${BASE}/api/reset-password/conferma`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, nuovaPassword })
    })

    if (res.ok)
      return 'ok'

    const body = await res.json()

    if (body.errore === 'scaduto')
      return 'scaduto'

    if (body.errore === 'token_non_valido')
      return 'token_non_valido'

    return 'errore'
  }
  catch {
    return 'errore'
  }
}

//* ----------------------------------------------------------------------------------------------------
//* Chatbot AI
// POST per inviare un messaggio al chatbot AI
export async function inviaChat(messaggio: string, history: MessaggioChat[], slugOpera?: string, slugAttivita?: string): Promise<string> {
  const res = await fetch(`${BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaggio, history, slugOpera, slugAttivita })
  })
  if (!res.ok) throw new Error('Errore chatbot')
  const data = await res.json()
  return data.risposta as string
}
