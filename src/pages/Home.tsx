import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import '../style/Home.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import EditorRichText from '../components/EditorRichText'
import { fetchHero, fetchOrari, modificaHero } from '../api'
import type { Hero, CardOrario } from '../api'
import { useAdmin } from '../AdminContext'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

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

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setFormFileImmagine(file)
    setFormAnteprima(URL.createObjectURL(file))
  }

  async function salva() {
    if (!hero) return
    setCaricamento(true)
    try {
      let immaginePath = hero.immagine
      if (formFileImmagine) {
        const fd = new FormData()
        fd.append('immagine', formFileImmagine)
        const res = await fetch(`${BASE_URL}/api/upload`, { method: 'POST', body: fd })
        const data = await res.json()
        immaginePath = data.path
      }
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
          className={`home-hero-img${isEditMode ? ' form-opera-img-cliccabile' : ''}`}
          onClick={isEditMode ? () => fileInputRef.current?.click() : undefined}
          title={isEditMode ? 'Clicca per cambiare immagine' : undefined}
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
