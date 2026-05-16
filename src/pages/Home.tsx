import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLoaderData } from 'react-router-dom'
import '../style/Home.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import EditorRichText from '../components/EditorRichText'
import MappaLeaflet from '../components/MappaLeaflet'
import { modificaHero, modificaCardOrario, eliminaCardOrario, creaCardOrario, modificaRigaOrario, eliminaRigaOrario, creaRigaOrario } from '../api'
import type { Hero, CardOrario, InfoChiesa } from '../api'
import { useAdmin } from '../AdminContext'

// URL base per le chiamate aPI
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

//* ----------------------------------------------------------------------------------------------------
//* Componente Home
function Home() {
  // State, red e destrutturazione context per gestione admin e modalità modifica
  const navigate = useNavigate()
  const { isEditMode, setIsEditMode } = useAdmin()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Dati iniziali dal loader (già disponibili al primo render, nessun flash)
  const { hero: heroIniziale, orari: orariIniziali, infoChiesa } = useLoaderData() as { hero: Hero; orari: CardOrario[]; infoChiesa: InfoChiesa | null }

  // State per hero e orari (inizializzati dal loader, aggiornabili dopo le modifiche)
  const [hero, setHero] = useState<Hero>(heroIniziale)
  const [orari, setOrari] = useState<CardOrario[]>(orariIniziali)

  // State per la modifica dell'hero
  const [formTitolo, setFormTitolo] = useState('')
  const [formSottotitolo, setFormSottotitolo] = useState('')
  const [formBottone, setFormBottone] = useState('')
  const [formDescrizione, setFormDescrizione] = useState('')
  const [formAnteprima, setFormAnteprima] = useState('')
  const [formFileImmagine, setFormFileImmagine] = useState<File | null>(null)
  const [caricamento, setCaricamento] = useState(false)

  // Riempie i form coi dati correnti durante la modifica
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

  //* ----------------------------------------------------------------------------------------------------
  //* Funzione per gestione cambio immagine (salva il file e crea un'anteprima)
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setFormFileImmagine(file)
    setFormAnteprima(URL.createObjectURL(file))
  }

  //* ----------------------------------------------------------------------------------------------------
  //* Modifiche state orari + CRUD orari con chiamate api
  //* Modifiche state di react
  // Modifico titolo card sullo state react
  function updateCardTitolo(cardId: number, titolo: string) {
    setOrari(prev => prev.map(c => c.id === cardId ? { ...c, titolo } : c))
  }

  // Modifico nome riga sullo state react
  function updateRigaNome(cardId: number, rigaId: number, nome: string) {
    setOrari(prev => prev.map(c => c.id === cardId ? {
      ...c, righe: c.righe.map(r => r.id === rigaId ? { ...r, nome } : r)
    } : c))
  }

  // Modifico fascia oraria sullo state react
  function updateRigaFascia(cardId: number, rigaId: number, fascia_oraria: string) {
    setOrari(prev => prev.map(c => c.id === cardId ? {
      ...c, righe: c.righe.map(r => r.id === rigaId ? { ...r, fascia_oraria } : r)
    } : c))
  }

  //* CRUD orari dopo le modifiche dello state
  // PUT card orario
  async function salvaCardTitolo(cardId: number) {
    const card = orari.find(c => c.id === cardId)
    if (!card) return
    await modificaCardOrario(cardId, { titolo: card.titolo })
  }

  // PUT riga orario
  async function salvaRiga(cardId: number, rigaId: number) {
    const riga = orari.find(c => c.id === cardId)?.righe.find(r => r.id === rigaId)
    if (!riga) return
    await modificaRigaOrario(rigaId, { nome: riga.nome, fascia_oraria: riga.fascia_oraria })
  }

  // POST card orario
  async function aggiungiCard() {
    const ordine = orari.length > 0 ? Math.max(...orari.map(c => c.ordine)) + 1 : 0
    const nuova = await creaCardOrario({ titolo: 'Nuova categoria', ordine })
    setOrari(prev => [...prev, nuova])
  }

  // POST riga orario
  async function aggiungiRiga(cardId: number) {
    const card = orari.find(c => c.id === cardId)
    if (!card) return
    const ordine = card.righe.length > 0 ? Math.max(...card.righe.map(r => r.ordine)) + 1 : 0
    const nuova = await creaRigaOrario({ card_id: cardId, nome: '', fascia_oraria: '', ordine })
    setOrari(prev => prev.map(c => c.id === cardId ? { ...c, righe: [...c.righe, nuova] } : c))
  }

  // DELETE card orario
  async function eliminaCardHandler(cardId: number) {
    await eliminaCardOrario(cardId)
    setOrari(prev => prev.filter(c => c.id !== cardId))
  }

  // DELETE riga orario
  async function eliminaRigaHandler(cardId: number, rigaId: number) {
    await eliminaRigaOrario(rigaId)
    setOrari(prev => prev.map(c => c.id === cardId ? { ...c, righe: c.righe.filter(r => r.id !== rigaId) } : c))
  }

  //* ----------------------------------------------------------------------------------------------------
  //* Funzione per salvare le modifiche dell'hero
  async function salva() {
    if (!hero) return

    setCaricamento(true)

    try {
      // Foto attuale
      let immaginePath = hero.immagine

      // Se formFIleImmagine = true, ho caricato una nuova immagine, allora la salvo con post api 
      if (formFileImmagine) {
        const fd = new FormData()
        fd.append('immagine', formFileImmagine)
        const res = await fetch(`${BASE_URL}/api/upload`, { method: 'POST', body: fd })
        const data = await res.json()
        immaginePath = data.path
      }

      // Salvo le modifiche all'hero con put api 
      const aggiornato = await modificaHero(hero.id, {
        titolo: formTitolo.trim(),
        sottotitolo: formSottotitolo.trim(),
        immagine: immaginePath,
        testo_bottone: formBottone.trim(),
        descrizione: formDescrizione,
      })

      // Aggiorno llo state dell'hero e esco dall'edit mode dopo le modifiche
      setHero(aggiornato)
      setIsEditMode(false)
    } finally {
      setCaricamento(false)
    }
  }

  //* ----------------------------------------------------------------------------------------------------
  //* Render
  return (
    <>
      {/* Navbar */}
      <Navbar />

      {/* Hero */}
      <div className="home-hero">
        {/* Immagine dell'hero (quella caricata o quella di default) */}
        <img
          src={isEditMode ? formAnteprima : (hero?.immagine ?? '/img/internoTaggia.jpg')}
          alt="Interno della chiesa"
          className="home-hero-img"
        />

        {/* Titolo, sottotitolo e bottone dell'hero (con form se sono in edit mode) */}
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

        {/* Se clicco "Cambia immagine", renderizzo la finestra per inserire l'immagine da cartella */}
        {isEditMode && (
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        )}
      </div>

      {/* Descrizione editabile con TipTap (EditorRichText)  */}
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

      {/* Bottoni salva/annulla se sono in edit mode */}
      {isEditMode && (
        <div className="form-opera-azioni" style={{ maxWidth: '1100px', margin: '0 auto 2rem', padding: '1.2rem 1.5rem 0' }}>
          <button className="modal-btn-annulla" onClick={() => setIsEditMode(false)}>Annulla</button>
          <button className="modal-btn-accedi" onClick={salva} disabled={caricamento}>
            {caricamento ? 'Salvataggio…' : 'Salva'}
          </button>
        </div>
      )}

      {/* Card orari + Mappa */}
      <div className="home-info-sezione">

        {/* Colonna card orari (con form se sono in edit mode) */}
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

        {/* Colonna mappa */}
        <div className="home-mappa">
          <h2 className="home-sezione-titolo">Dove siamo</h2>
          {infoChiesa?.latitudine && infoChiesa?.longitudine ? (
            <>
              <MappaLeaflet lat={infoChiesa.latitudine} lon={infoChiesa.longitudine} className="home-mappa-leaflet" />
              <a
                className="home-mappa-link"
                href={`https://www.google.com/maps?q=${infoChiesa.latitudine},${infoChiesa.longitudine}`}
                target="_blank"
                rel="noreferrer"
              >
                Apri in Google Maps ↗
              </a>
            </>
          ) : (
            <p style={{ color: '#9a8a7a', fontSize: '0.9rem', textAlign: 'center', padding: '2rem 0' }}>
              Posizione non configurata
            </p>
          )}
        </div>

      </div>

      {/* Footer */}
      <Footer />
    </>
  )
}

export default Home
