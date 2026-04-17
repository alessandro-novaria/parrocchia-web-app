import { useState, useEffect } from 'react'
import { useNavigate, useLoaderData } from 'react-router-dom'
import '../style/Home.css'
import '../style/Chiesa.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CardOpera from '../components/CardOpera'
import EditorRichText from '../components/EditorRichText'
import { modificaChiesa } from '../api'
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
      <div className="home-contenuto">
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
          {opere.map(opera => (
            <CardOpera
              key={opera.id}
              opera={opera}
              isAdmin={isAdmin}
              onEliminaOpera={() => setOpere(prev => prev.filter(o => o.id !== opera.id))}
            />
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
