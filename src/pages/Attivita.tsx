import { useState, useEffect } from 'react'
import { useNavigate, useLoaderData } from 'react-router-dom'
import '../style/Chiesa.css'
import '../style/Attivita.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CardAttivita from '../components/CardAttivita'
import EditorRichText from '../components/EditorRichText'
import { modificaPaginaAttivita, riordinaAttivita } from '../api'
import type { Attivita as AttivitaType, PaginaAttivita } from '../api'
import { useAdmin } from '../AdminContext'

//* ----------------------------------------------------------------------------------------------------
//* Componente Attività
function Attivita() {
  // Destrutturazione del context e navigate
  const { isAdmin, isEditMode, setIsEditMode } = useAdmin()
  const navigate = useNavigate()

  // Dati iniziali caricati con il loader della route
  const { attivita: attivitaIniziale, pagina: paginaIniziale } = useLoaderData() as { attivita: AttivitaType[]; pagina: PaginaAttivita }

  // State per attività, pagina e form
  const [attivita, setAttivita] = useState<AttivitaType[]>(attivitaIniziale)
  const [pagina, setPagina] = useState<PaginaAttivita>(paginaIniziale)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const [formTitolo, setFormTitolo] = useState('')
  const [formSottotitolo, setFormSottotitolo] = useState('')
  const [formDescrizione, setFormDescrizione] = useState('')
  const [caricamento, setCaricamento] = useState(false)

  //* --------------------------------------------------------------------------------------------
  //* Funzioni
  // Quando si entra in modalità modifica, popola i campi del form con i dati della pagina
  useEffect(() => {
    if (isEditMode && pagina) {
      setFormTitolo(pagina.titolo)
      setFormSottotitolo(pagina.sottotitolo)
      setFormDescrizione(pagina.descrizione)
    }
  }, [isEditMode])

  // Funzione drop: riordina attività localmente e salva sul server
  async function handleDrop(dropIndex: number) {
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragIndex(null); setDragOverIndex(null); return
    }
    const nuove = [...attivita]
    const [mossa] = nuove.splice(dragIndex, 1)
    nuove.splice(dropIndex, 0, mossa)
    setAttivita(nuove)
    setDragIndex(null); setDragOverIndex(null)
    await riordinaAttivita(nuove.map((a, i) => ({ id: a.id, ordine: i })))
  }

  // Funzione per salvare le modifiche alla pagina
  async function salvaHeader() {
    if (!pagina) return

    setCaricamento(true)

    try {
      const aggiornata = await modificaPaginaAttivita(pagina.id, {
        titolo: formTitolo.trim(),
        sottotitolo: formSottotitolo.trim(),
        descrizione: formDescrizione,
      })
      setPagina(aggiornata)
      setIsEditMode(false)
    } finally {
      setCaricamento(false)
    }
  }

  //* ----------------------------------------------------------------------------------------------------
  //* Render
  return (
    <>
      <Navbar />

      {/* Intestazione */}
      <div className="chiesa-header">
        {isEditMode ? (
          <>
            <input className="form-chiesa-titolo" value={formTitolo} onChange={e => setFormTitolo(e.target.value)} placeholder="Titolo..." />
            <input className="form-chiesa-sottotitolo" value={formSottotitolo} onChange={e => setFormSottotitolo(e.target.value)} placeholder="Sottotitolo..." />
          </>
        ) : (
          <>
            <h1 className="chiesa-header-titolo">{pagina?.titolo}</h1>
            <p className="chiesa-header-sottotitolo">{pagina?.sottotitolo}</p>
          </>
        )}
      </div>

      {/* Descrizione pagina (TipTap) */}
      <div className="attivita-contenuto">
        {isEditMode ? (
          <EditorRichText value={formDescrizione} onChange={setFormDescrizione} placeholder="Descrizione..." minHeight="180px" />
        ) : (
          pagina?.descrizione && <div className="home-testo" dangerouslySetInnerHTML={{ __html: pagina.descrizione }} />
        )}
      </div>

      {/* Bottoni salva/annulla */}
      {isEditMode && (
        <div className="form-opera-azioni" style={{ maxWidth: '760px', margin: '0 auto 0', padding: '0.5rem 2rem 0' }}>
          <button className="modal-btn-annulla" onClick={() => setIsEditMode(false)}>Annulla</button>
          <button className="modal-btn-accedi" onClick={salvaHeader} disabled={caricamento}>
            {caricamento ? 'Salvataggio…' : 'Salva'}
          </button>
        </div>
      )}


      {/* Lista card attività */}
      <div className="attivita-lista">
        <h2 className="chiesa-griglia-titolo">Le nostre attività</h2>
        {attivita.map((att, i) => (
          <div
            key={att.id}
            draggable={isAdmin}
            onDragStart={() => setDragIndex(i)}
            onDragOver={e => { e.preventDefault(); setDragOverIndex(i) }}
            onDrop={() => handleDrop(i)}
            onDragEnd={() => { setDragIndex(null); setDragOverIndex(null) }}
            style={{
              opacity: dragIndex === i ? 0.4 : 1,
              boxShadow: dragOverIndex === i && dragIndex !== null && dragIndex !== i
                ? (dragIndex > i ? '0 -4px 0 #926d6d' : '0 4px 0 #926d6d')
                : 'none',
              borderRadius: '16px',
              transition: 'opacity 0.15s',
            }}
          >
            <CardAttivita
              attivita={att}
              isAdmin={isAdmin}
              onEliminaAttivita={() => setAttivita(prev => prev.filter(a => a.id !== att.id))}
            />
          </div>
        ))}
        {isAdmin && (
          <button className="attivita-card attivita-card-aggiungi" onClick={() => navigate('/attivita/nuova')}>
            <span className="card-aggiungi-plus">+</span>
          </button>
        )}
      </div>

      <Footer />
    </>
  )
}

export default Attivita
