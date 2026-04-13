import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import '../style/Home.css'
import '../style/Chiesa.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import EditorRichText from '../components/EditorRichText'
import { fetchPaginaChiesa, modificaChiesa } from '../api'
import type { PaginaChiesa } from '../api'

function PaginaFormChiesa() {
  const navigate = useNavigate()
  const [pagina, setPagina] = useState<PaginaChiesa | null>(null)
  const [titolo, setTitolo] = useState('')
  const [sottotitolo, setSottotitolo] = useState('')
  const [descrizione, setDescrizione] = useState('')
  const [errore, setErrore] = useState('')
  const [caricamento, setCaricamento] = useState(false)

  useEffect(() => {
    fetchPaginaChiesa().then(p => {
      if (!p) return
      setPagina(p)
      setTitolo(p.titolo)
      setSottotitolo(p.sottotitolo)
      setDescrizione(p.descrizione)
    })
  }, [])

  async function salva() {
    const descrizioneTesto = descrizione.replace(/<[^>]*>/g, '').trim()
    if (!titolo.trim() || !descrizioneTesto) {
      setErrore('Titolo e descrizione sono obbligatori.')
      return
    }
    if (!pagina) return
    setCaricamento(true)
    setErrore('')
    try {
      await modificaChiesa(pagina.id, { titolo: titolo.trim(), sottotitolo: sottotitolo.trim(), descrizione: descrizione.trim() })
      navigate('/chiesa')
    } catch {
      setErrore('Errore durante il salvataggio.')
    } finally {
      setCaricamento(false)
    }
  }

  return (
    <>
      <Navbar />

      {/* -------------------- INTESTAZIONE EDITABILE -------------------- */}
      <div className="chiesa-header">
        <input
          className="form-chiesa-titolo"
          value={titolo}
          onChange={e => setTitolo(e.target.value)}
          placeholder="Titolo..."
        />
        <input
          className="form-chiesa-sottotitolo"
          value={sottotitolo}
          onChange={e => setSottotitolo(e.target.value)}
          placeholder="Sottotitolo..."
        />
      </div>

      {/* -------------------- DESCRIZIONE EDITABILE -------------------- */}
      <div className="home-contenuto">
        <EditorRichText
          value={descrizione}
          onChange={setDescrizione}
          placeholder="Descrizione..."
          minHeight="280px"
        />
      </div>

      {errore && <p className="modal-errore" style={{ textAlign: 'center', marginTop: '1rem' }}>{errore}</p>}

      {/* -------------------- AZIONI -------------------- */}
      <div className="form-opera-azioni" style={{ maxWidth: '900px', margin: '0 auto 3rem', padding: '1.2rem 1.5rem 0' }}>
        <button className="modal-btn-annulla" onClick={() => navigate('/chiesa')}>Annulla</button>
        <button className="modal-btn-accedi" onClick={salva} disabled={caricamento}>
          {caricamento ? 'Salvataggio…' : 'Salva'}
        </button>
      </div>

      <Footer />
    </>
  )
}

export default PaginaFormChiesa
