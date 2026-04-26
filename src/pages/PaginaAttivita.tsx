import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLoaderData } from 'react-router-dom'
import '../style/Attivita.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import EditorRichText from '../components/EditorRichText'
import { modificaAttivita } from '../api'
import type { Attivita } from '../api'
import { useAdmin } from '../AdminContext'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

type TipoSfondo = 'colore' | 'immagine'

//* ----------------------------------------------------------------------------------------------------
//* Componente PaginaAttivita
function PaginaAttivita() {
  // Navigate 
  const navigate = useNavigate()

  // Costante per capire se sono in edit mode (da AdminContext) e ref per input file
  const { isEditMode, setIsEditMode } = useAdmin()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const fileSfondoRef = useRef<HTMLInputElement>(null)

  // State per l'attività (caricato con useLoaderData) e per i form di modifica
  const { attivita: attivitaLoader } = useLoaderData() as { attivita: Attivita }
  const [attivita, setAttivita] = useState<Attivita>(attivitaLoader)

  // State per il form di modifica 
  const [formSlug, setFormSlug] = useState('')
  const [formTitolo, setFormTitolo] = useState('')
  const [formDurata, setFormDurata] = useState('')
  const [formPerChi, setFormPerChi] = useState('')
  const [formDescrizione, setFormDescrizione] = useState('')
  const [formAnteprima, setFormAnteprima] = useState<string | null>(null)
  const [formFileImmagine, setFormFileImmagine] = useState<File | null>(null)
  const [tipoSfondo, setTipoSfondo] = useState<TipoSfondo>('colore')
  const [sfondoColore, setSfondoColore] = useState('#7a5a5a')
  const [sfondoImmagineFile, setSfondoImmagineFile] = useState<File | null>(null)
  const [sfondoImmagineAnteprima, setSfondoImmagineAnteprima] = useState<string | null>(null)
  const [caricamento, setCaricamento] = useState(false)

  // Anteprima del colore card o dell'immagine nel selettore sfondo
  function getSfondoCorrente(): React.CSSProperties {
    if (tipoSfondo === 'colore') return { background: sfondoColore }
    if (sfondoImmagineAnteprima) return { backgroundImage: `url(${sfondoImmagineAnteprima})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    return { background: '#7a5a5a' }
  }

  // Popola i form con i dati dell'attività corrente quando entro in edit mode
  useEffect(() => {
    if (isEditMode && attivita) {
      setFormSlug(attivita.slug ?? '')
      setFormTitolo(attivita.titolo)
      setFormDurata(attivita.durata)
      setFormPerChi(attivita.per_chi)
      setFormDescrizione(attivita.descrizione)
      setFormAnteprima(attivita.immagine)
      setFormFileImmagine(null)
      setSfondoImmagineFile(null)

      // Determino il tipo di sfondo attuale dalla card
      if (attivita.immagine_sfondo) {
        setTipoSfondo('immagine')
        setSfondoImmagineAnteprima(attivita.immagine_sfondo)
      }
      else if (attivita.sfondo?.startsWith('linear-gradient')) {
        setTipoSfondo('colore')
        setSfondoImmagineAnteprima(null)
        const match = attivita.sfondo.match(/#[0-9a-fA-F]{3,6}/g)
        setSfondoColore(match?.[0] ?? '#7a5a5a')
      }
      else {
        setTipoSfondo('colore')
        setSfondoImmagineAnteprima(null)
        setSfondoColore(attivita.sfondo ?? '#7a5a5a')
      }
    }
  }, [isEditMode])

  // Funzione perr salvare le modifiche
  async function salva() {
    setCaricamento(true)

    try {
      let sfondo: string | null = null
      let immagine: string | null = formAnteprima
      let immagine_sfondo: string | null = null

      // Imposto lo sfondo in base al tipo scelto (colore o immagine)
      if (tipoSfondo === 'colore') {
        sfondo = sfondoColore
      }
      else if (tipoSfondo === 'immagine') {
        sfondo = null

        if (sfondoImmagineFile) {
          const fd = new FormData()
          fd.append('immagine', sfondoImmagineFile)
          const res = await fetch(`${BASE_URL}/api/upload`, { method: 'POST', body: fd })
          const data = await res.json()
          immagine_sfondo = data.path
        }
        else {
          immagine_sfondo = attivita.immagine_sfondo
        }
      }

      // Immagine della pagina
      if (formFileImmagine) {
        const fd = new FormData()
        fd.append('immagine', formFileImmagine)
        const res = await fetch(`${BASE_URL}/api/upload`, { method: 'POST', body: fd })
        const data = await res.json()
        immagine = data.path
      }

      // Chiamo l'API per modificare l'attività
      const aggiornata = await modificaAttivita(attivita.id, {
        slug: formSlug.trim() || (attivita.slug ?? ''),
        titolo: formTitolo.trim(),
        durata: formDurata.trim(),
        per_chi: formPerChi.trim(),
        immagine,
        immagine_sfondo,
        sfondo,
        descrizione: formDescrizione,
        ordine: attivita.ordine,
      })

      // Se lo slug è stato modificato, navigo al nuovo URL, altrimenti aggiorno lo stato locale
      if (aggiornata.slug && aggiornata.slug !== attivita.slug) {
        navigate(`/attivita/${aggiornata.slug}`)
      }
      else {
        setAttivita(aggiornata)
        setIsEditMode(false)
      }
    }
    finally {
      setCaricamento(false)
    }
  }

  //* ----------------------------------------------------------------------------------------------------
  //* Render
  return (
    <>
      <Navbar />

      {/* Header sempre con il colore standard */}
      <div className="attivita-header" style={{ background: '#7a5a5a' }}>
        {isEditMode ? (
          <input
            className="attivita-form-titolo"
            value={formTitolo}
            onChange={e => setFormTitolo(e.target.value)}
            placeholder="Titolo attività..."
          />
        ) : (
          <h1 className="attivita-header-titolo">{attivita.titolo}</h1>
        )}

        {/* Durata e Per chi */}
        {(attivita.durata || attivita.per_chi || isEditMode) && (
          <div className="attivita-header-meta">
            {(attivita.durata || isEditMode) && (
              <div className="attivita-header-meta-voce">
                <span className="attivita-header-meta-label">Durata</span>
                {isEditMode
                  ? <input className="attivita-form-meta-input" value={formDurata} onChange={e => setFormDurata(e.target.value)} placeholder="es. 2 ore" />
                  : <span className="attivita-header-meta-valore">{attivita.durata}</span>
                }
              </div>
            )}
            {(attivita.per_chi || isEditMode) && (
              <div className="attivita-header-meta-voce">
                <span className="attivita-header-meta-label">Per chi</span>
                {isEditMode
                  ? <input className="attivita-form-meta-input" value={formPerChi} onChange={e => setFormPerChi(e.target.value)} placeholder="es. bambini 6-12 anni" />
                  : <span className="attivita-header-meta-valore">{attivita.per_chi}</span>
                }
              </div>
            )}
          </div>
        )}
      </div>

      {/* Corpo pagina */}
      <div className="attivita-corpo">

        {/* Selettore sfondo card (solo in edit mode) */}
        {isEditMode && (
          <div className="modal-sezione" style={{ marginBottom: '1.5rem' }}>
            <p className="modal-sezione-titolo">Sfondo card</p>
            <div className="sfondo-picker">
              <div className="sfondo-picker-tabs">
                {(['colore', 'immagine'] as TipoSfondo[]).map(t => (
                  <button key={t} className={`sfondo-picker-tab${tipoSfondo === t ? ' attivo' : ''}`} onClick={() => setTipoSfondo(t)}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>

              {tipoSfondo === 'colore' && (
                <div className="sfondo-picker-colori">
                  <input type="color" value={sfondoColore} onChange={e => setSfondoColore(e.target.value)} />
                  <span style={{ fontSize: '0.85rem', color: '#777' }}>Scegli un colore</span>
                </div>
              )}

              {tipoSfondo === 'immagine' && (
                <>
                  <input type="file" accept="image/*" ref={fileSfondoRef} style={{ display: 'none' }} onChange={e => {
                    const f = e.target.files?.[0]
                    if (!f) return
                    setSfondoImmagineFile(f)
                    setSfondoImmagineAnteprima(URL.createObjectURL(f))
                  }} />
                  <button className="modal-btn-annulla" onClick={() => fileSfondoRef.current?.click()}>
                    {sfondoImmagineAnteprima ? 'Cambia immagine sfondo' : 'Scegli immagine sfondo'}
                  </button>
                </>
              )}

              {/* Anteprima sfondo card */}
              <div className="sfondo-picker-anteprima" style={getSfondoCorrente()} />
            </div>
          </div>
        )}

        {/* Immagine di dettaglio nella pagina (sempre disponibile in edit mode) */}
        {isEditMode && (
          <div className="modal-sezione" style={{ marginBottom: '1.5rem' }}>
            <p className="modal-sezione-titolo">Immagine pagina (opzionale)</p>
            <input type="file" accept="image/*" ref={fileInputRef} style={{ display: 'none' }} onChange={e => {
              const f = e.target.files?.[0]
              if (!f) return
              setFormFileImmagine(f)
              setFormAnteprima(URL.createObjectURL(f))
            }} />
            {formAnteprima
              ? <img className="attivita-immagine attivita-immagine-cliccabile" src={formAnteprima} alt="" onClick={() => fileInputRef.current?.click()} title="Clicca per cambiare" />
              : <div className="attivita-immagine-placeholder" onClick={() => fileInputRef.current?.click()}>
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
                </svg>
                <p>Aggiungi immagine</p>
              </div>
            }
          </div>
        )}

        {/* Immagine in visualizzazione */}
        {!isEditMode && attivita.immagine && (
          <img className="attivita-immagine" src={attivita.immagine} alt={attivita.titolo} />
        )}

        {/* Descrizione */}
        {isEditMode ? (
          <EditorRichText value={formDescrizione} onChange={setFormDescrizione} placeholder="Descrizione..." minHeight="200px" />
        ) : (
          <div className="home-testo" dangerouslySetInnerHTML={{ __html: attivita.descrizione }} />
        )}

        {/* Slug */}
        {isEditMode && (
          <div className="form-opera-slug-area">
            <span>Slug URL:</span>
            <input
              className="form-opera-slug-input"
              value={formSlug}
              onChange={e => setFormSlug(e.target.value)}
              placeholder="es. grest-estivo"
            />
          </div>
        )}

        {/* Bottoni salva/annulla */}
        {isEditMode && (
          <div className="form-opera-azioni" style={{ marginTop: '1.5rem' }}>
            <button className="modal-btn-annulla" onClick={() => setIsEditMode(false)}>Annulla</button>
            <button className="modal-btn-accedi" onClick={salva} disabled={caricamento}>
              {caricamento ? 'Salvataggio…' : 'Salva'}
            </button>
          </div>
        )}
      </div>

      <Footer />
    </>
  )
}

export default PaginaAttivita
