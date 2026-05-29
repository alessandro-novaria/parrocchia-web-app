import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import '../style/Attivita.css'
import '../style/Opere.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import EditorRichText from '../components/EditorRichText'
import { creaAttivita } from '../api'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

type TipoSfondo = 'colore' | 'immagine'

function toSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

//* ----------------------------------------------------------------------------------------------------
//* Componente PaginaFormAttivita
function PaginaFormAttivita() {

  // Navigate per reindirizzare dopo la creazione
  const navigate = useNavigate()

  // Riferimenti agli input file per poterli attivare da altri elementi
  const fileInputRef = useRef<HTMLInputElement>(null)
  const fileSfondoRef = useRef<HTMLInputElement>(null)

  // Stati per i campi del form
  const [titolo, setTitolo] = useState('')
  const [slug, setSlug] = useState('')
  const [slugManuale, setSlugManuale] = useState(false)
  const [durata, setDurata] = useState('')
  const [perChi, setPerChi] = useState('')
  const [descrizione, setDescrizione] = useState('')
  const [tipoSfondo, setTipoSfondo] = useState<TipoSfondo>('colore')
  const [sfondoColore, setSfondoColore] = useState('#7a5a5a')
  const [sfondoImmagineFile, setSfondoImmagineFile] = useState<File | null>(null)
  const [sfondoImmagineAnteprima, setSfondoImmagineAnteprima] = useState<string | null>(null)
  const [fileImmagine, setFileImmagine] = useState<File | null>(null)
  const [anteprimaImmagine, setAnteprimaImmagine] = useState<string | null>(null)
  const [errore, setErrore] = useState('')
  const [caricamento, setCaricamento] = useState(false)

  //* ----------------------------------------------------------------------------------------------------
  //* Funzioni di utilità
  // Restituisce lo stile CSS per l'anteprima dello sfondo in base al tipo scelto
  function getSfondoPreview(): React.CSSProperties {
    if (tipoSfondo === 'colore') return { background: sfondoColore }
    if (sfondoImmagineAnteprima) return { backgroundImage: `url(${sfondoImmagineAnteprima})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    return { background: '#ccc' }
  }

  // Aggiorna il titolo e, se lo slug non è stato modificato manualmente, aggiorna anche lo slug
  function handleTitoloChange(val: string) {
    setTitolo(val)
    if (!slugManuale) setSlug(toSlug(val))
  }

  // Funzione per salvare la nuova attività
  async function salva() {
    if (!titolo.trim() || !slug.trim()) {
      setErrore('Titolo e slug sono obbligatori.')
      return
    }
    setCaricamento(true)
    setErrore('')

    try {
      let sfondo: string | null = null
      let immagine: string | null = null
      let immagine_sfondo: string | null = null

      // Imposto lo sfondo in base al tipo scelto (colore o immagine)
      if (tipoSfondo === 'colore') {
        sfondo = sfondoColore
      }
      else if (tipoSfondo === 'immagine' && sfondoImmagineFile) {
        const fd = new FormData()
        fd.append('immagine', sfondoImmagineFile)
        const res = await fetch(`${BASE_URL}/api/upload`, { method: 'POST', body: fd })
        const data = await res.json()
        immagine_sfondo = data.path
      }

      // Immagine della pagina
      if (fileImmagine) {
        const fd = new FormData()
        fd.append('immagine', fileImmagine)
        const res = await fetch(`${BASE_URL}/api/upload`, { method: 'POST', body: fd })
        const data = await res.json()
        immagine = data.path
      }

      // Chiamo l'API per creare la nuova attività
      await creaAttivita({ slug: slug.trim(), titolo: titolo.trim(), durata: durata.trim(), per_chi: perChi.trim(), immagine, immagine_sfondo, sfondo, descrizione })
      navigate('/attivita')
    }
    catch {
      setErrore('Errore durante il salvataggio.')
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

      <div className="pagina-opera">
        <div className="intestazione">
          <input
            className="form-opera-titolo"
            placeholder="Titolo attività..."
            value={titolo}
            onChange={e => handleTitoloChange(e.target.value)}
          />
          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
            <input className="form-opera-sottotitolo" placeholder="Durata (es. 2 ore)" value={durata} onChange={e => setDurata(e.target.value)} style={{ flex: 1 }} />
            <input className="form-opera-sottotitolo" placeholder="Per chi (es. bambini 6-12 anni)" value={perChi} onChange={e => setPerChi(e.target.value)} style={{ flex: 1 }} />
          </div>
        </div>

        <hr className="separatore" />

        {/* Sfondo card */}
        <div className="riquadro-info">
          <h3 className="riquadro-titolo">Sfondo card</h3>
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

            <div className="sfondo-picker-anteprima" style={getSfondoPreview()} />
          </div>
        </div>

        {/* Immagine di dettaglio nella pagina (sempre disponibile) */}
        <div className="riquadro-info">
          <h3 className="riquadro-titolo">Immagine pagina (opzionale)</h3>
          <input type="file" accept="image/*" ref={fileInputRef} style={{ display: 'none' }} onChange={e => {
            const f = e.target.files?.[0]
            if (!f) return
            setFileImmagine(f)
            setAnteprimaImmagine(URL.createObjectURL(f))
          }} />
          {anteprimaImmagine
            ? <img className="attivita-immagine attivita-immagine-cliccabile" src={anteprimaImmagine} alt="" onClick={() => fileInputRef.current?.click()} title="Clicca per cambiare" />
            : <div className="attivita-immagine-placeholder" onClick={() => fileInputRef.current?.click()}>
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
              </svg>
              <p>Aggiungi immagine (opzionale)</p>
            </div>
          }
        </div>

        {/* Descrizione */}
        <div className="corpo" style={{ marginTop: '1.5rem' }}>
          <EditorRichText value={descrizione} onChange={setDescrizione} placeholder="Descrizione..." minHeight="200px" />
        </div>

        {/* Slug */}
        <div className="form-opera-slug-area">
          <span>Slug URL:</span>
          <input
            className="form-opera-slug-input"
            value={slug}
            onChange={e => { setSlug(e.target.value); setSlugManuale(true) }}
            placeholder="es. grest-estivo"
          />
        </div>

        {errore && <p className="modal-errore" style={{ marginTop: '1rem' }}>{errore}</p>}

        <div className="form-opera-azioni">
          <button className="modal-btn-annulla" onClick={() => navigate('/attivita')}>Annulla</button>
          <button className="modal-btn-accedi" onClick={salva} disabled={caricamento}>
            {caricamento ? 'Salvataggio…' : 'Salva'}
          </button>
        </div>
      </div>

      <Footer />
    </>
  )
}

export default PaginaFormAttivita
