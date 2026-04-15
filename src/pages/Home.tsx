import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import '../style/Home.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import EditorRichText from '../components/EditorRichText'
import { fetchHero, fetchOrari, modificaHero, modificaCardOrario, eliminaCardOrario, creaCardOrario, modificaRigaOrario, eliminaRigaOrario, creaRigaOrario } from '../api'
import type { Hero, CardOrario } from '../api'
import { useAdmin } from '../AdminContext'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

//* PAGINA HOME
function Home() {
  const navigate = useNavigate()
  const { isEditMode, setIsEditMode } = useAdmin()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [hero, setHero] = useState<Hero | null>(null)
  const [orari, setOrari] = useState<CardOrario[]>([])

  // Campi form hero (usati solo in modalità modifica)
  const [formTitolo, setFormTitolo] = useState('')
  const [formSottotitolo, setFormSottotitolo] = useState('')
  const [formBottone, setFormBottone] = useState('')
  const [formDescrizione, setFormDescrizione] = useState('')
  const [formAnteprima, setFormAnteprima] = useState('')
  const [formFileImmagine, setFormFileImmagine] = useState<File | null>(null)
  const [caricamento, setCaricamento] = useState(false)

  // Fetch per hero e orari
  useEffect(() => {
    fetchHero().then(setHero)
    fetchOrari().then(setOrari)
  }, [])

  // Quando si entra in modalità modifica, pre-riempie il form con i dati correnti
  useEffect(() => {
    if (isEditMode && hero) {
      setFormTitolo(hero.titolo)
      setFormSottotitolo(hero.sottotitolo)
      setFormBottone(hero.testo_bottone)
      setFormDescrizione(hero.descrizione)
      setFormAnteprima(hero.immagine)
      setFormFileImmagine(null)
    }
  }, [isEditMode])

  //* Funzione per gestione cambio immagine (salva il file e crea un'anteprima)
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setFormFileImmagine(file)
    setFormAnteprima(URL.createObjectURL(file))
  }

  // -------------------- Orari CRUD --------------------
  function updateCardTitolo(cardId: number, titolo: string) {
    setOrari(prev => prev.map(c => c.id === cardId ? { ...c, titolo } : c))
  }

  function updateRigaNome(cardId: number, rigaId: number, nome: string) {
    setOrari(prev => prev.map(c => c.id === cardId ? {
      ...c, righe: c.righe.map(r => r.id === rigaId ? { ...r, nome } : r)
    } : c))
  }

  function updateRigaFascia(cardId: number, rigaId: number, fascia_oraria: string) {
    setOrari(prev => prev.map(c => c.id === cardId ? {
      ...c, righe: c.righe.map(r => r.id === rigaId ? { ...r, fascia_oraria } : r)
    } : c))
  }

  async function salvaCardTitolo(cardId: number) {
    const card = orari.find(c => c.id === cardId)
    if (!card) return
    await modificaCardOrario(cardId, { titolo: card.titolo })
  }

  async function salvaRiga(cardId: number, rigaId: number) {
    const riga = orari.find(c => c.id === cardId)?.righe.find(r => r.id === rigaId)
    if (!riga) return
    await modificaRigaOrario(rigaId, { nome: riga.nome, fascia_oraria: riga.fascia_oraria })
  }

  async function aggiungiCard() {
    const ordine = orari.length > 0 ? Math.max(...orari.map(c => c.ordine)) + 1 : 0
    const nuova = await creaCardOrario({ titolo: 'Nuova categoria', ordine })
    setOrari(prev => [...prev, nuova])
  }

  async function eliminaCardHandler(cardId: number) {
    await eliminaCardOrario(cardId)
    setOrari(prev => prev.filter(c => c.id !== cardId))
  }

  async function aggiungiRiga(cardId: number) {
    const card = orari.find(c => c.id === cardId)
    if (!card) return
    const ordine = card.righe.length > 0 ? Math.max(...card.righe.map(r => r.ordine)) + 1 : 0
    const nuova = await creaRigaOrario({ card_id: cardId, nome: '', fascia_oraria: '', ordine })
    setOrari(prev => prev.map(c => c.id === cardId ? { ...c, righe: [...c.righe, nuova] } : c))
  }

  async function eliminaRigaHandler(cardId: number, rigaId: number) {
    await eliminaRigaOrario(rigaId)
    setOrari(prev => prev.map(c => c.id === cardId ? { ...c, righe: c.righe.filter(r => r.id !== rigaId) } : c))
  }

  //* Funzione per salvare l'eventuale caricamento di una nuova immagine e le modifiche all'hero
  async function salva() {
    if (!hero) return
    setCaricamento(true)
    try {
      // Foto attuale
      let immaginePath = hero.immagine

      // Se sceglo una nuova foto la carico
      if (formFileImmagine) {
        const fd = new FormData()
        fd.append('immagine', formFileImmagine)
        const res = await fetch(`${BASE_URL}/api/upload`, { method: 'POST', body: fd })
        const data = await res.json()
        immaginePath = data.path
      }

      // Salvo le modifiche al hero (con nuova foto se caricata)
      const aggiornato = await modificaHero(hero.id, {
        titolo: formTitolo.trim(),
        sottotitolo: formSottotitolo.trim(),
        immagine: immaginePath,
        testo_bottone: formBottone.trim(),
        descrizione: formDescrizione,
      })

      setHero(aggiornato)
      setIsEditMode(false)
    } finally {
      setCaricamento(false)
    }
  }

  return (
    <>
      {/* -------------------- NAVBAR -------------------- */}
      <Navbar />

      {/* -------------------- HERO -------------------- */}
      <div className="home-hero">
        {/* Input file nascosto — aperto dal click sull'immagine in modifica */}
        {isEditMode && (
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        )}
        <img
          src={isEditMode ? formAnteprima : (hero?.immagine ?? '/img/internoTaggia.jpg')}
          alt="Interno della chiesa"
          className="home-hero-img"
        />
        <div className="home-hero-overlay">
          {isEditMode ? (
            <>
              <input
                className="form-hero-titolo"
                value={formTitolo}
                onChange={e => setFormTitolo(e.target.value)}
                placeholder="Titolo..."
              />
              <input
                className="form-hero-sottotitolo"
                value={formSottotitolo}
                onChange={e => setFormSottotitolo(e.target.value)}
                placeholder="Sottotitolo..."
              />
              <input
                className="form-hero-bottone"
                value={formBottone}
                onChange={e => setFormBottone(e.target.value)}
                placeholder="Testo bottone..."
              />
            </>
          ) : (
            <>
              <h1 className="home-hero-titolo">{hero?.titolo}</h1>
              <p className="home-hero-luogo">{hero?.sottotitolo}</p>
              <button className="home-hero-btn" onClick={() => navigate('/chiesa')}>
                {hero?.testo_bottone}
              </button>
            </>
          )}
        </div>

        {/* Bottone cambia immagine — dopo l'overlay (z-index superiore) */}
        {isEditMode && (
          <button
            className="hero-cambia-immagine-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            Cambia immagine
          </button>
        )}
      </div>

      {/* -------------------- DESCRIZIONE -------------------- */}
      {isEditMode ? (
        <div className="home-contenuto">
          <EditorRichText
            value={formDescrizione}
            onChange={setFormDescrizione}
            placeholder="Descrizione della home (lascia vuoto per non mostrare nulla)…"
            minHeight="180px"
          />
        </div>
      ) : (
        hero?.descrizione && (
          <div className="home-contenuto">
            <div className="home-testo" dangerouslySetInnerHTML={{ __html: hero.descrizione }} />
          </div>
        )
      )}

      {/* -------------------- AZIONI SALVA/ANNULLA -------------------- */}
      {isEditMode && (
        <div className="form-opera-azioni" style={{ maxWidth: '1100px', margin: '0 auto 2rem', padding: '1.2rem 1.5rem 0' }}>
          <button className="modal-btn-annulla" onClick={() => setIsEditMode(false)}>Annulla</button>
          <button className="modal-btn-accedi" onClick={salva} disabled={caricamento}>
            {caricamento ? 'Salvataggio…' : 'Salva'}
          </button>
        </div>
      )}

      {/* -------------------- ORARI + MAPPA -------------------- */}
      <div className="home-info-sezione">

        {/* Colonna sinistra: orari */}
        {isEditMode ? (
          <div className="home-orari">
            <h2 className="home-sezione-titolo">Orari</h2>
            {orari.map(card => (
              <div key={card.id} className="orari-card-edit">
                <div className="orari-card-intestazione">
                  <input
                    className="orari-card-titolo-input"
                    value={card.titolo}
                    onChange={e => updateCardTitolo(card.id, e.target.value)}
                    onBlur={() => salvaCardTitolo(card.id)}
                  />
                  <button
                    className="orari-elimina-btn"
                    onClick={() => eliminaCardHandler(card.id)}
                    title="Elimina categoria"
                  >✕</button>
                </div>
                <table className="home-orari-tabella">
                  <tbody>
                    {card.righe.map(riga => (
                      <tr key={riga.id}>
                        <td className="home-orari-giorno">
                          <input
                            className="orari-riga-input"
                            value={riga.nome}
                            onChange={e => updateRigaNome(card.id, riga.id, e.target.value)}
                            onBlur={() => salvaRiga(card.id, riga.id)}
                            placeholder="Giorno / occasione"
                          />
                        </td>
                        <td className="home-orari-ore">
                          <input
                            className="orari-riga-input"
                            value={riga.fascia_oraria}
                            onChange={e => updateRigaFascia(card.id, riga.id, e.target.value)}
                            onBlur={() => salvaRiga(card.id, riga.id)}
                            placeholder="Orario"
                          />
                        </td>
                        <td style={{ width: '2rem' }}>
                          <button
                            className="orari-elimina-btn"
                            onClick={() => eliminaRigaHandler(card.id, riga.id)}
                            title="Elimina riga"
                          >✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <button className="orari-aggiungi-btn" onClick={() => aggiungiRiga(card.id)}>
                  + Riga
                </button>
              </div>
            ))}
            <button className="orari-aggiungi-card-btn" onClick={aggiungiCard}>
              + Categoria
            </button>
          </div>
        ) : (
          <div className="home-orari">
            <h2 className="home-sezione-titolo">Orari</h2>
            {orari.map(card => (
              <div key={card.id}>
                <h3 className="home-orari-categoria">{card.titolo}</h3>
                <table className="home-orari-tabella">
                  <tbody>
                    {card.righe.map(riga => (
                      <tr key={riga.id}>
                        <td className="home-orari-giorno">{riga.nome}</td>
                        <td className="home-orari-ore">{riga.fascia_oraria}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}

        {/* Colonna destra: mappa */}
        <div className="home-mappa">
          <h2 className="home-sezione-titolo">Dove siamo</h2>
          <iframe
            className="home-mappa-iframe"
            src="https://www.openstreetmap.org/export/embed.html?bbox=7.845,43.843,7.862,43.851&layer=mapnik&marker=43.847,7.853"
            title="Posizione della chiesa"
            allowFullScreen
          />
          <a
            className="home-mappa-link"
            href="https://www.openstreetmap.org/?mlat=43.847&mlon=7.853#map=16/43.847/7.853"
            target="_blank"
            rel="noreferrer"
          >
            Apri in OpenStreetMap ↗
          </a>
        </div>

      </div>

      {/* -------------------- FOOTER -------------------- */}
      <Footer />
    </>
  )
}

export default Home
