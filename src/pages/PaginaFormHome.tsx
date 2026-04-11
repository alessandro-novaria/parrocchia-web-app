import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import '../style/Home.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { fetchHero, modificaHero } from '../api'
import type { Hero } from '../api'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

function PaginaFormHome() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [hero, setHero] = useState<Hero | null>(null)
  const [titolo, setTitolo] = useState('')
  const [sottotitolo, setSottotitolo] = useState('')
  const [testoBottone, setTestoBottone] = useState('')
  const [anteprima, setAnteprima] = useState('')
  const [fileImmagine, setFileImmagine] = useState<File | null>(null)
  const [errore, setErrore] = useState('')
  const [caricamento, setCaricamento] = useState(false)

  useEffect(() => {
    fetchHero().then(h => {
      if (!h) return
      setHero(h)
      setTitolo(h.titolo)
      setSottotitolo(h.sottotitolo)
      setTestoBottone(h.testo_bottone)
      setAnteprima(h.immagine)
    })
  }, [])

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setFileImmagine(file)
    setAnteprima(URL.createObjectURL(file))
  }

  async function salva() {
    if (!titolo.trim()) {
      setErrore('Il titolo è obbligatorio.')
      return
    }
    if (!hero) return
    setCaricamento(true)
    setErrore('')
    try {
      let immaginePath = hero.immagine
      if (fileImmagine) {
        const formData = new FormData()
        formData.append('immagine', fileImmagine)
        const res = await fetch(`${BASE_URL}/api/upload`, { method: 'POST', body: formData })
        const data = await res.json()
        immaginePath = data.path
      }
      await modificaHero(hero.id, {
        titolo: titolo.trim(),
        sottotitolo: sottotitolo.trim(),
        immagine: immaginePath,
        testo_bottone: testoBottone.trim()
      })
      navigate('/')
    } catch {
      setErrore('Errore durante il salvataggio.')
    } finally {
      setCaricamento(false)
    }
  }

  return (
    <>
      <Navbar />

      {/* -------------------- HERO EDITABILE -------------------- */}
      <div className="home-hero">
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        <img
          src={anteprima || '/img/internoTaggia.jpg'}
          alt="Hero"
          className="home-hero-img"
          style={{ cursor: 'pointer', opacity: 0.85 }}
          onClick={() => fileInputRef.current?.click()}
          title="Clicca per cambiare immagine"
        />
        <div className="home-hero-overlay">
          <input
            className="form-hero-titolo"
            value={titolo}
            onChange={e => setTitolo(e.target.value)}
            placeholder="Titolo..."
          />
          <input
            className="form-hero-sottotitolo"
            value={sottotitolo}
            onChange={e => setSottotitolo(e.target.value)}
            placeholder="Sottotitolo..."
          />
          <input
            className="form-hero-bottone"
            value={testoBottone}
            onChange={e => setTestoBottone(e.target.value)}
            placeholder="Testo bottone..."
          />
        </div>
      </div>

      {errore && <p className="modal-errore" style={{ textAlign: 'center', marginTop: '1rem' }}>{errore}</p>}

      {/* -------------------- AZIONI -------------------- */}
      <div className="form-opera-azioni" style={{ maxWidth: '900px', margin: '0 auto 3rem', padding: '1.2rem 1.5rem 0' }}>
        <button className="modal-btn-annulla" onClick={() => navigate('/')}>Annulla</button>
        <button className="modal-btn-accedi" onClick={salva} disabled={caricamento}>
          {caricamento ? 'Salvataggio…' : 'Salva'}
        </button>
      </div>

      <Footer />
    </>
  )
}

export default PaginaFormHome
