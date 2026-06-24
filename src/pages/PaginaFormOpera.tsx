import { useState, useRef } from 'react'
import { useNavigate, useLoaderData } from 'react-router-dom'
import '../style/Opere.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import EditorRichText from '../components/EditorRichText'
import PiantinaChiesa from '../components/PiantinaChiesa'
import { creaOpera } from '../api'
import type { Opera } from '../api'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

// Tipo per le righe del riquadro
type InfoRow = { nome: string; valore: string }

// Converto il titolo in slug url standard (Opera nuova --> opera-nuova) 
function toSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

//* ----------------------------------------------------------------------------------------------------
//* Componente PaginaFormOpera
function PaginaFormOpera() {
  // Navigazione e ref per input file
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { opere, infoChiesa } = useLoaderData() as { opere: Opera[]; infoChiesa: import('../api').InfoChiesa | null }

  // Stati per i campi del form
  const [titolo, setTitolo] = useState('')
  const [sottotitolo, setSottotitolo] = useState('')
  const [descrizione, setDescrizione] = useState('')
  const [qrSlug, setQrSlug] = useState('')
  const [slugManuale, setSlugManuale] = useState(false)
  const [anteprima, setAnteprima] = useState('')
  const [fileImmagine, setFileImmagine] = useState<File | null>(null)
  const [info, setInfo] = useState<InfoRow[]>([])
  const [domande, setDomande] = useState<string[]>([])
  const [mappaX, setMappaX] = useState<number | null>(null)
  const [mappaY, setMappaY] = useState<number | null>(null)
  const [errore, setErrore] = useState('')
  const [caricamento, setCaricamento] = useState(false)

  //* ---------------------------------------------------------------------------------------------------- 
  //* Funzioni di utilità per gestire il form
  // Funzione per aggiornare lo slug automaticamente
  function handleTitoloChange(val: string) {
    setTitolo(val)
    if (!slugManuale) setQrSlug(toSlug(val))
  }

  // Funzione per aprire le cartelle e selezionare un'immagine
  function handleImmagineClick() {
    fileInputRef.current?.click()
  }

  // Funzione per gestire la selezione dell'immagine e mostrare l'anteprima
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setFileImmagine(file)
    setAnteprima(URL.createObjectURL(file))
  }

  // Funzioni per aggiungere/rimuovere e modificare righe di info al riquadro
  function aggiungiInfo() {
    setInfo(prev => [...prev, { nome: '', valore: '' }])
  }

  function rimuoviInfo(idx: number) {
    setInfo(prev => prev.filter((_, i) => i !== idx))
  }

  function aggiornaInfo(idx: number, campo: 'nome' | 'valore', valore: string) {
    setInfo(prev => prev.map((r, i) => i === idx ? { ...r, [campo]: valore } : r))
  }

  function aggiungiDomanda() {
    if (domande.length >= 3) return
    setDomande(prev => [...prev, ''])
  }

  function rimuoviDomanda(idx: number) {
    setDomande(prev => prev.filter((_, i) => i !== idx))
  }

  function aggiornaDomanda(idx: number, valore: string) {
    setDomande(prev => prev.map((d, i) => i === idx ? valore : d))
  }

  // Funzione per salvare l'opera (titolo, descrizione, slug e immagine obbligatori)
  async function salva() {
    const descrizioneTesto = descrizione.replace(/<[^>]*>/g, '').trim()

    if (!titolo.trim() || !descrizioneTesto || !qrSlug.trim()) {
      setErrore('Titolo, descrizione e slug sono obbligatori.')
      return
    }

    if (!anteprima) {
      setErrore("Inserisci un'immagine.")
      return
    }

    setCaricamento(true)
    setErrore('')

    try {
      let immaginePath = ''

      // Se è stata selezionata una nuova immagine, la carico sul server con post api su upload
      if (fileImmagine) {
        const formData = new FormData()
        formData.append('immagine', fileImmagine)
        const res = await fetch(`${BASE_URL}/api/upload`, { method: 'POST', body: formData })
        const data = await res.json()
        immaginePath = data.path
      }

      // Creo l'opera con post api passando tutte le info 
      await creaOpera({
        titolo: titolo.trim(),
        sottotitolo: sottotitolo.trim() || null,
        immagine: immaginePath,
        descrizione,
        qr_slug: qrSlug.trim(),
        mappa_x: mappaX,
        mappa_y: mappaY,
        info: info.filter(r => r.nome.trim()),
        domande: domande.filter(d => d.trim()),
      })

      // Navigo programmaticamente a chiesa dopo il salvataggio
      navigate('/chiesa')
    }
    catch {
      setErrore('Errore durante il salvataggio.')
    }
    finally {
      setCaricamento(false)
    }
  }

  return (
    <>
      {/* Navbar */}
      <Navbar />

      <div className="pagina-opera">
        {/* Intestazione */}
        <div className="intestazione">
          <input
            className="form-opera-titolo"
            placeholder="Titolo..."
            value={titolo}
            onChange={e => handleTitoloChange(e.target.value)}
          />
          <input
            className="form-opera-sottotitolo"
            placeholder="Sottotitolo... (opzionale)"
            value={sottotitolo}
            onChange={e => setSottotitolo(e.target.value)}
          />
        </div>

        <hr className="separatore" />

        {/* Immagine */}
        <div className="corpo">
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />

          {anteprima ? (
            <img
              className="immagine-opera form-opera-img-cliccabile"
              src={anteprima}
              alt="Anteprima"
              onClick={handleImmagineClick}
              title="Clicca per cambiare immagine"
            />
          ) : (
            <div className="form-opera-img-placeholder" onClick={handleImmagineClick}>
              <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <p>Inserisci immagine</p>
            </div>
          )}

          {/* Descrizione editabile con TipTap (EditorRichText) */}
          <EditorRichText
            value={descrizione}
            onChange={setDescrizione}
            placeholder="Descrizione..."
            minHeight="200px"
          />
        </div>

        {/* Riquadro info */}
        <div className="riquadro-info">
          <h3 className="riquadro-titolo">Informazioni sull'opera</h3>
          <table className="tabella-info">
            <tbody>
              {info.map((riga, i) => (
                <tr key={i}>
                  <td className="info-etichetta">
                    <input
                      className="form-opera-info-input"
                      placeholder="Nome (es. Autore)"
                      value={riga.nome}
                      onChange={e => aggiornaInfo(i, 'nome', e.target.value)}
                    />
                  </td>
                  <td className="info-valore">
                    <input
                      className="form-opera-info-input"
                      placeholder="Valore"
                      value={riga.valore}
                      onChange={e => aggiornaInfo(i, 'valore', e.target.value)}
                    />
                  </td>
                  <td style={{ width: '32px', verticalAlign: 'middle' }}>
                    <button className="form-opera-rimuovi-info" onClick={() => rimuoviInfo(i)}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="form-opera-aggiungi-info" onClick={aggiungiInfo} title="Aggiungi campo">+</button>
        </div>

        {/* Domande suggerite chatbot */}
        <div className="riquadro-info">
          <h3 className="riquadro-titolo">Domande suggerite chatbot (max 3)</h3>
          <table className="tabella-info">
            <tbody>
              {domande.map((d, i) => (
                <tr key={i}>
                  <td className="info-valore" style={{ width: '100%' }}>
                    <input
                      className="form-opera-info-input"
                      placeholder="Es. Chi ha dipinto questa cappella?"
                      value={d}
                      onChange={e => aggiornaDomanda(i, e.target.value)}
                    />
                  </td>
                  <td style={{ width: '32px', verticalAlign: 'middle' }}>
                    <button className="form-opera-rimuovi-info" onClick={() => rimuoviDomanda(i)}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {domande.length < 3 && (
            <button className="form-opera-aggiungi-info" onClick={aggiungiDomanda} title="Aggiungi domanda">+</button>
          )}
        </div>

        {/* Slug */}
        <div className="form-opera-slug-area">
          <span>Slug URL:</span>
          <input
            className="form-opera-slug-input"
            value={qrSlug}
            onChange={e => { setQrSlug(e.target.value); setSlugManuale(true) }}
            placeholder="es. cappella-san-benedetto"
          />
        </div>

        {/* Posizione sulla planimetria */}
        <PiantinaChiesa
          opere={opere}
          modificabile
          posizione={{ x: mappaX, y: mappaY }}
          onCambiaPos={(x, y) => { setMappaX(x); setMappaY(y) }}
          planimetriaPath={infoChiesa?.planimetria_path}
          planimetriaDimensione={infoChiesa?.planimetria_dimensione}
          planimetriaOrizzontale={infoChiesa?.planimetria_orizzontale}
        />

        {/* Errori e azioni */}
        {errore && <p className="modal-errore" style={{ marginTop: '1rem' }}>{errore}</p>}

        {/* Bottoni di azione per annullare o salvare l'opera */}
        <div className="form-opera-azioni">
          <button className="modal-btn-annulla" onClick={() => navigate('/chiesa')}>Annulla</button>
          <button className="modal-btn-accedi" onClick={salva} disabled={caricamento}>
            {caricamento ? 'Salvataggio…' : 'Salva'}
          </button>
        </div>

      </div>

      {/* Footer */}
      <Footer />
    </>
  )
}

export default PaginaFormOpera
