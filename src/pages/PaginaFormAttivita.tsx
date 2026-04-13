import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import '../style/Home.css'
import '../style/Chiesa.css'
import '../style/Attivita.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CardAttivita from '../components/CardAttivita'
import EditorRichText from '../components/EditorRichText'
import { fetchAttivita, fetchPaginaAttivita, modificaPaginaAttivita, creaAttivita, modificaAttivita } from '../api'
import type { Attivita as AttivitaType, PaginaAttivita } from '../api'

function PaginaFormAttivita() {
  const navigate = useNavigate()

  // Dati pagina e lista attività
  const [pagina, setPagina] = useState<PaginaAttivita | null>(null)
  const [attivita, setAttivita] = useState<AttivitaType[]>([])

  // Campi header editabili
  const [titoloPagina, setTitoloPagina] = useState('')
  const [sottotitoloPagina, setSottotitoloPagina] = useState('')

  // Stato modal aggiungi/modifica attività
  const [modalAperto, setModalAperto] = useState(false)
  const [attivitaInModifica, setAttivitaInModifica] = useState<AttivitaType | null>(null)
  const [formTitolo, setFormTitolo] = useState('')
  const [formQuando, setFormQuando] = useState('')
  const [formTarget, setFormTarget] = useState('')
  const [formDescrizione, setFormDescrizione] = useState('')
  const [formErrore, setFormErrore] = useState('')
  const [formCaricamento, setFormCaricamento] = useState(false)

  // Stato salvataggio header
  const [errore, setErrore] = useState('')
  const [caricamento, setCaricamento] = useState(false)

  useEffect(() => {
    fetchAttivita().then(setAttivita)
    fetchPaginaAttivita().then(p => {
      if (!p) return
      setPagina(p)
      setTitoloPagina(p.titolo)
      setSottotitoloPagina(p.sottotitolo)
    })
  }, [])

  // Apre il modal per aggiungere (att undefined) o modificare (att definita)
  function apriModal(att?: AttivitaType) {
    setAttivitaInModifica(att ?? null)
    setFormTitolo(att?.titolo ?? '')
    setFormQuando(att?.quando ?? '')
    setFormTarget(att?.target ?? '')
    setFormDescrizione(att?.descrizione ?? '')
    setFormErrore('')
    setModalAperto(true)
  }

  function chiudiModal() {
    setModalAperto(false)
    setAttivitaInModifica(null)
  }

  async function salvaAttivita() {
    if (!formTitolo.trim()) {
      setFormErrore('Il titolo è obbligatorio.')
      return
    }
    setFormCaricamento(true)
    setFormErrore('')
    try {
      const dati = {
        titolo: formTitolo.trim(),
        quando: formQuando.trim(),
        target: formTarget.trim(),
        descrizione: formDescrizione.trim(),
        ordine: attivitaInModifica?.ordine ?? attivita.length
      }
      if (attivitaInModifica) {
        const aggiornata = await modificaAttivita(attivitaInModifica.id, dati)
        setAttivita(prev => prev.map(a => a.id === aggiornata.id ? aggiornata : a))
      } else {
        const nuova = await creaAttivita(dati)
        setAttivita(prev => [...prev, nuova])
      }
      chiudiModal()
    } catch {
      setFormErrore('Errore durante il salvataggio.')
    } finally {
      setFormCaricamento(false)
    }
  }

  async function salvaHeader() {
    if (!titoloPagina.trim()) {
      setErrore('Il titolo è obbligatorio.')
      return
    }
    if (!pagina) return
    setCaricamento(true)
    setErrore('')
    try {
      await modificaPaginaAttivita(pagina.id, { titolo: titoloPagina.trim(), sottotitolo: sottotitoloPagina.trim() })
      navigate('/attivita')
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
          value={titoloPagina}
          onChange={e => setTitoloPagina(e.target.value)}
          placeholder="Titolo..."
        />
        <input
          className="form-chiesa-sottotitolo"
          value={sottotitoloPagina}
          onChange={e => setSottotitoloPagina(e.target.value)}
          placeholder="Sottotitolo..."
        />
      </div>

      {/* -------------------- CARDS CON PULSANTI EDIT -------------------- */}
      <div className="attivita-lista">
        {attivita.map((att, i) => (
          <CardAttivita
            key={att.id}
            attivita={att}
            index={i}
            isAdmin={true}
            onEliminaAttivita={() => setAttivita(prev => prev.filter(a => a.id !== att.id))}
            onModificaAttivita={() => apriModal(att)}
          />
        ))}
        <button className="attivita-card attivita-card-aggiungi" onClick={() => apriModal()}>
          <span className="card-aggiungi-plus">+</span>
        </button>
      </div>

      {errore && <p className="modal-errore" style={{ textAlign: 'center', marginTop: '1rem' }}>{errore}</p>}

      {/* -------------------- AZIONI HEADER -------------------- */}
      <div className="form-opera-azioni" style={{ maxWidth: '900px', margin: '0 auto 3rem', padding: '1.2rem 1.5rem 0' }}>
        <button className="modal-btn-annulla" onClick={() => navigate('/attivita')}>Annulla</button>
        <button className="modal-btn-accedi" onClick={salvaHeader} disabled={caricamento}>
          {caricamento ? 'Salvataggio…' : 'Salva'}
        </button>
      </div>

      {/* -------------------- MODAL AGGIUNGI/MODIFICA ATTIVITÀ -------------------- */}
      {modalAperto && (
        <div className="modal-overlay" onClick={chiudiModal}>
          <div className="attivita-card form-att-modal" onClick={e => e.stopPropagation()}>
            <div className="attivita-card-corpo">
              <input
                className="form-att-titolo"
                value={formTitolo}
                onChange={e => setFormTitolo(e.target.value)}
                placeholder="Titolo attività..."
              />
              <div className="attivita-card-meta">
                <span>🗓 <input className="form-att-meta-input" value={formQuando} onChange={e => setFormQuando(e.target.value)} placeholder="Quando..." /></span>
                <span>👤 <input className="form-att-meta-input" value={formTarget} onChange={e => setFormTarget(e.target.value)} placeholder="Per chi..." /></span>
              </div>
              <EditorRichText
                value={formDescrizione}
                onChange={setFormDescrizione}
                placeholder="Descrizione..."
                minHeight="100px"
              />
            </div>
            {formErrore && <p className="modal-errore" style={{ padding: '0 2rem' }}>{formErrore}</p>}
            <div className="form-opera-azioni" style={{ margin: 0, padding: '0.8rem 2rem 1.5rem', borderTop: '1px solid #e0dbd3' }}>
              <button className="modal-btn-annulla" onClick={chiudiModal}>Annulla</button>
              <button className="modal-btn-accedi" onClick={salvaAttivita} disabled={formCaricamento}>
                {formCaricamento ? 'Salvataggio…' : 'Salva'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  )
}

export default PaginaFormAttivita
