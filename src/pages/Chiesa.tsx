import { useState, useEffect } from 'react'
import { useNavigate, useLoaderData } from 'react-router-dom'
import '../style/Home.css'
import '../style/Chiesa.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CardOpera from '../components/CardOpera'
import EditorRichText from '../components/EditorRichText'
import { modificaChiesa, riordinaOpere } from '../api'
import type { Opera, PaginaChiesa } from '../api'
import { useAdmin } from '../AdminContext'

//* ----------------------------------------------------------------------------------------------------
//* Componente Chiesa
function Chiesa() {
  // Destrutturazione per il context admin
  const { isAdmin, isEditMode, setIsEditMode } = useAdmin()

  // Navigate per navigazione programmatica
  const navigate = useNavigate()

  // Dati iniziali dal loader
  const { opere: opereIniziali, pagina: paginaIniziale } = useLoaderData() as { opere: Opera[]; pagina: PaginaChiesa }

  // State per opere e pagina (inizializzati dal loader, aggiornabili dopo le modifiche)
  const [opere, setOpere] = useState<Opera[]>(opereIniziali)
  const [pagina, setPagina] = useState<PaginaChiesa>(paginaIniziale)

  // State riordinamento iopere (indice card trascinata, indice card su cui passo sopra)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  // State per i form durante la modifica
  const [formTitolo, setFormTitolo] = useState('')
  const [formSottotitolo, setFormSottotitolo] = useState('')
  const [formDescrizione, setFormDescrizione] = useState('')
  const [caricamento, setCaricamento] = useState(false)

  // Riempie il form di input coi valori attuali in modalità modifica
  useEffect(() => {
    if (isEditMode && pagina) {
      setFormTitolo(pagina.titolo)
      setFormSottotitolo(pagina.sottotitolo)
      setFormDescrizione(pagina.descrizione)
    }
  }, [isEditMode])

  //* ----------------------------------------------------------------------------------------------------
  // * Funzione per salvare le modifiche alla pagina (chiamata al click su "Salva")
  async function salva() {
    if (!pagina) return

    setCaricamento(true)

    try {
      const aggiornata = await modificaChiesa(pagina.id, {
        titolo: formTitolo.trim(),
        sottotitolo: formSottotitolo.trim(),
        descrizione: formDescrizione,
      })

      // Aggiorno lo state della pagina e esco dalla edit mode
      setPagina(aggiornata)
      setIsEditMode(false)
    } finally {
      setCaricamento(false)
    }
  }

  //* ----------------------------------------------------------------------------------------------------
  //* Funzione drop: riordina opere localmente e salva sul server
  async function handleDrop(dropIndex: number) {
    // Se non tascino nulla o rilascio la card trascinata su se stessa, non faccio nulla
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragIndex(null)
      setDragOverIndex(null)
      return
    }

    // Creo una copia dell'arrey opere
    const nuove = [...opere]

    /* Con "splice (1)" rimuovo 1 elemento dall'indice dragIndex dell'arrya "nuove" 
    e salvo in mossa l'elemento rimosso (cioè l'opera trascinata) */
    const [mossa] = nuove.splice(dragIndex, 1)

    // Inserisco la mossa all'indice corretto senza rimuovere nulla con splice (0)
    nuove.splice(dropIndex, 0, mossa)

    // Aggiorno gli state con il nuovo ordine 
    setOpere(nuove)
    setDragIndex(null)
    setDragOverIndex(null)

    // Salvo il nuovo ordine delle card sul db con una chiamata API
    await riordinaOpere(nuove.map((o, i) => ({ id: o.id, ordine: i })))
  }

  //* ----------------------------------------------------------------------------------------------------
  //* Render
  return (
    <>
      {/* Navbar */}
      <Navbar />

      {/* Intestazione titolo e sottotitolo (con form se sono in edit mode) */}
      <div className="chiesa-header">
        {isEditMode ? (
          <>
            <input
              className="form-chiesa-titolo"
              value={formTitolo}
              onChange={e => setFormTitolo(e.target.value)}
              placeholder="Titolo..."
            />
            <input
              className="form-chiesa-sottotitolo"
              value={formSottotitolo}
              onChange={e => setFormSottotitolo(e.target.value)}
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

      {/* Descrizione editabile con TipTap (EditorRichText)  */}
      <div className="chiesa-contenuto">
        {isEditMode ? (
          <EditorRichText
            value={formDescrizione}
            onChange={setFormDescrizione}
            placeholder="Descrizione..."
            minHeight="280px"
          />
        ) : (
          pagina && <div className="home-testo" dangerouslySetInnerHTML={{ __html: pagina.descrizione }} />
        )}
      </div>

      {/* Bottoni salva/annulla */}
      {isEditMode && (
        <div className="form-opera-azioni" style={{ maxWidth: '900px', margin: '0 auto 3rem', padding: '1.2rem 1.5rem 0' }}>
          <button className="modal-btn-annulla" onClick={() => setIsEditMode(false)}>Annulla</button>
          <button className="modal-btn-accedi" onClick={salva} disabled={caricamento}>
            {caricamento ? 'Salvataggio…' : 'Salva'}
          </button>
        </div>
      )}

      {/* Card Opere (con card + se sono loggato, al click apro il form vuoto per la nuova opera) */}
      <div className="chiesa-griglia-sezione">
        <h2 className="chiesa-griglia-titolo">Esplora le opere</h2>
        <div className="chiesa-griglia">
          {opere.map((opera, i) => (
            <div
              key={opera.id}
              draggable={isAdmin}
              onDragStart={() => setDragIndex(i)}
              onDragOver={e => { e.preventDefault(); setDragOverIndex(i) }}
              onDrop={() => handleDrop(i)}
              onDragEnd={() => { setDragIndex(null); setDragOverIndex(null) }}
              style={{
                opacity: dragIndex === i ? 0.4 : 1,
                boxShadow: dragOverIndex === i && dragIndex !== null && dragIndex !== i
                  ? (dragIndex > i ? '-4px 0 0 #926d6d' : '4px 0 0 #926d6d')
                  : 'none',
                borderRadius: '12px',
                transition: 'opacity 0.15s',
              }}
            >
              <CardOpera
                opera={opera}
                isAdmin={isAdmin}
                onEliminaOpera={() => setOpere(prev => prev.filter(o => o.id !== opera.id))}
              />
            </div>
          ))}
          {isAdmin && (
            <button className="cappella-card cappella-card-aggiungi" onClick={() => navigate('/opera/nuova')}>
              <span className="card-aggiungi-plus">+</span>
            </button>
          )}
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </>
  )
}

export default Chiesa
