import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import '../style/Home.css'
import '../style/Chiesa.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CardOpera from '../components/CardOpera'
import EditorRichText from '../components/EditorRichText'
import { fetchOpere, fetchPaginaChiesa, modificaChiesa } from '../api'
import type { Opera, PaginaChiesa } from '../api'
import { useAdmin } from '../AdminContext'

// * PAGINA CHIESA
function Chiesa() {
  // Costante per gestire l'admin (se isEditMode = true allora sto modificando)
  const { isAdmin, isEditMode, setIsEditMode } = useAdmin()

  // Costante per navigazione programmatica (dopo creazione nuova opera si va alla pagina di quella opera)
  const navigate = useNavigate()

  // State
  const [opere, setOpere] = useState<Opera[]>([])
  const [pagina, setPagina] = useState<PaginaChiesa | null>(null)

  // Campi form (usati solo in modalità modifica)
  const [formTitolo, setFormTitolo] = useState('')
  const [formSottotitolo, setFormSottotitolo] = useState('')
  const [formDescrizione, setFormDescrizione] = useState('')
  const [caricamento, setCaricamento] = useState(false)

  // Effect per fetch opere e contenuto pagina chiesa
  useEffect(() => {
    fetchOpere().then(setOpere)
    fetchPaginaChiesa().then(setPagina)
  }, [])

  // Effect per fetch che riepmie il form di input in modalità modifica
  useEffect(() => {
    if (isEditMode && pagina) {
      setFormTitolo(pagina.titolo)
      setFormSottotitolo(pagina.sottotitolo)
      setFormDescrizione(pagina.descrizione)
    }
  }, [isEditMode])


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
      setPagina(aggiornata)
      setIsEditMode(false)
    } finally {
      setCaricamento(false)
    }
  }

  // * Render della pagina
  return (
    <>
      {/* -------------------- NAVBAR -------------------- */}
      <Navbar />

      {/* -------------------- INTESTAZIONE PAGINA -------------------- */}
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

      {/* -------------------- DESCRIZIONE -------------------- */}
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

      {/* -------------------- AZIONI SALVA/ANNULLA -------------------- */}
      {isEditMode && (
        <div className="form-opera-azioni" style={{ maxWidth: '900px', margin: '0 auto 3rem', padding: '1.2rem 1.5rem 0' }}>
          <button className="modal-btn-annulla" onClick={() => setIsEditMode(false)}>Annulla</button>
          <button className="modal-btn-accedi" onClick={salva} disabled={caricamento}>
            {caricamento ? 'Salvataggio…' : 'Salva'}
          </button>
        </div>
      )}

      {/* -------------------- CARD OPERE -------------------- */}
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

      {/* -------------------- FOOTER -------------------- */}
      <Footer />
    </>
  )
}

export default Chiesa
