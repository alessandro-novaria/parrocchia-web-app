import { useState, useEffect } from 'react'
import '../style/Home.css'
import '../style/Attivita.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CardAttivita from '../components/CardAttivita'
import EditorRichText from '../components/EditorRichText'
import { fetchAttivita, fetchPaginaAttivita, modificaPaginaAttivita, creaAttivita, modificaAttivita } from '../api'
import type { Attivita as AttivitaType, PaginaAttivita } from '../api'
import { useAdmin } from '../AdminContext'

//* ----------------------------------------------------------------------------------------------------
//* Componente Attività
function Attivita() {
  // Destrutturazione per variaibli del contex admin
  const { isAdmin, isEditMode, setIsEditMode } = useAdmin()

  // State di card attività e pagina attività
  const [attivita, setAttivita] = useState<AttivitaType[]>([])
  const [pagina, setPagina] = useState<PaginaAttivita | null>(null)

  // State per il modal e le modifiche delle card attività
  const [modalAperto, setModalAperto] = useState(false)
  const [attivitaInModifica, setAttivitaInModifica] = useState<AttivitaType | null>(null)
  const [formTitolo, setFormTitolo] = useState('')
  const [formQuando, setFormQuando] = useState('')
  const [formTarget, setFormTarget] = useState('')
  const [formDescrizione, setFormDescrizione] = useState('')
  const [formErrore, setFormErrore] = useState('')
  const [formCaricamento, setFormCaricamento] = useState(false)

  // State per le modifiche della pagina attività
  const [formTitoloP, setFormTitoloP] = useState('')
  const [formSottotitoloP, setFormSottotitoloP] = useState('')
  const [caricamento, setCaricamento] = useState(false)

  // Fetch di pagina attività e card
  useEffect(() => {
    fetchAttivita().then(setAttivita)
    fetchPaginaAttivita().then(p => {
      if (!p) return
      setPagina(p)
      setFormTitoloP(p.titolo)
      setFormSottotitoloP(p.sottotitolo)
    })
  }, [])

  // Setto lo state di pagina attività quando cambia l'edit mode
  useEffect(() => {
    if (isEditMode && pagina) {
      setFormTitoloP(pagina.titolo)
      setFormSottotitoloP(pagina.sottotitolo)
    }
  }, [isEditMode])

  //* ---------------------------------------------------------------------------------------------
  //* Funzioni di utilità per creazione e modifiche card o modifiche pagina
  // Funzione per aprire il modal card che attiva gli state per le modifiche/creazioni
  function apriModal(att?: AttivitaType) {
    setAttivitaInModifica(att ?? null)
    setFormTitolo(att?.titolo ?? '')
    setFormQuando(att?.quando ?? '')
    setFormTarget(att?.target ?? '')
    setFormDescrizione(att?.descrizione ?? '')
    setFormErrore('')
    setModalAperto(true)
  }

  // Funzione per chiudere il modal che resetta lo state
  function chiudiModal() {
    setModalAperto(false)
    setAttivitaInModifica(null)
  }

  // Funzione per salvare le creazioni o modifiche di una card con aggionramento state e chiamate api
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
        descrizione: formDescrizione,
        ordine: attivitaInModifica?.ordine ?? attivita.length,
      }

      if (attivitaInModifica) {
        const aggiornata = await modificaAttivita(attivitaInModifica.id, dati)
        setAttivita(prev => prev.map(a => a.id === aggiornata.id ? aggiornata : a))
      }
      else {
        const nuova = await creaAttivita(dati)
        setAttivita(prev => [...prev, nuova])
      }

      chiudiModal()
    }
    catch {
      setFormErrore('Errore durante il salvataggio.')
    }
    finally {
      setFormCaricamento(false)
    }
  }

  // Funzione per salvare le modifiche della pagina attività
  async function salvaHeader() {
    if (!pagina) return
    setCaricamento(true)
    try {
      const aggiornata = await modificaPaginaAttivita(pagina.id, {
        titolo: formTitoloP.trim(),
        sottotitolo: formSottotitoloP.trim(),
      })
      setPagina(aggiornata)
      setIsEditMode(false)
    } finally {
      setCaricamento(false)
    }
  }

  //* ---------------------------------------------------------------------------------------------
  //* Render
  return (
    <>
      {/* Navbar */}
      <Navbar />

      {/* Intestazione (con form se sono in edit mode) */}
      <div className="chiesa-header">
        {isEditMode ? (
          <>
            <input
              className="form-chiesa-titolo"
              value={formTitoloP}
              onChange={e => setFormTitoloP(e.target.value)}
              placeholder="Titolo..."
            />
            <input
              className="form-chiesa-sottotitolo"
              value={formSottotitoloP}
              onChange={e => setFormSottotitoloP(e.target.value)}
              placeholder="Sottotitolo..."
            />
          </>
        ) : (
          <>
            <h1 className="chiesa-header-titolo">{pagina?.titolo}</h1>
            <p className="chiesa-header-sottotitolo">{pagina?.sottotitolo}</p>
          </>
        )}
      </div>

      {/* Card (con card + se sono in edit mode) */}
      <div className="attivita-lista">
        {attivita.map((att, i) => (
          <CardAttivita
            key={att.id}
            attivita={att}
            index={i}
            isAdmin={isAdmin}
            onEliminaAttivita={() => setAttivita(prev => prev.filter(a => a.id !== att.id))}
            onModificaAttivita={isAdmin ? () => apriModal(att) : undefined}
          />
        ))}
        {isAdmin && (
          <button className="attivita-card attivita-card-aggiungi" onClick={() => apriModal()}>
            <span className="card-aggiungi-plus">+</span>
          </button>
        )}
      </div>

      {/* Bottoni salva/annulla per l'intestazione */}
      {isEditMode && (
        <div className="form-opera-azioni" style={{ maxWidth: '900px', margin: '0 auto 3rem', padding: '1.2rem 1.5rem 0' }}>
          <button className="modal-btn-annulla" onClick={() => setIsEditMode(false)}>Annulla</button>
          <button className="modal-btn-accedi" onClick={salvaHeader} disabled={caricamento}>
            {caricamento ? 'Salvataggio…' : 'Salva'}
          </button>
        </div>
      )}

      {/* Modal attività */}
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

      {/* Footer */}
      <Footer />
    </>
  )
}

export default Attivita
