import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import '../style/Opere.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import EditorRichText from '../components/EditorRichText'
import { fetchOpera, modificaOpera, getInfo } from '../api'
import type { Opera } from '../api'
import { useAdmin } from '../AdminContext'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

// Tipo per le righe della tabella info
type InfoRow = { nome: string; valore: string }

// Definisce la forma del messaggio nella chat: chi lo manda e il testo
type Messaggio = { mittente: 'utente' | 'bot'; testo: string }

// Dati per i pallini sulla mappa
const palliniSVG = [
  { cx: 109, cy: 25, slug: 'cappella-san-benedetto-revelli' },
  { cx: 121, cy: 50, slug: null },
  { cx: 109, cy: 75, slug: 'cappella-santi-andrea-giuseppe-eligio' },
]

//* ----------------------------------------------------------------------------------------------------
//* Componente Opere
function Opere() {
  // Ricavo lo slug dall'url
  const { slug } = useParams<{ slug: string }>()

  // Navigate per navigazione programmatica
  const navigate = useNavigate()

  // Destrutturazione del context admin e ref per input file
  const { isEditMode, setIsEditMode } = useAdmin()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // State opera e chat
  const [opera, setOpera] = useState<Opera | null>(null)
  const [chatAperta, setChatAperta] = useState(false)
  const [chatLarghezza, setChatLarghezza] = useState(50)
  const [isDragging, setIsDragging] = useState(false)
  const [messaggi, setMessaggi] = useState<Messaggio[]>([])
  const [inputTesto, setInputTesto] = useState('')
  const [visitati, setVisitati] = useState<Set<string>>(new Set())
  const fineMessaggi = useRef<HTMLDivElement>(null)

  // State per il form di modifica
  const [formTitolo, setFormTitolo] = useState('')
  const [formSottotitolo, setFormSottotitolo] = useState('')
  const [formDescrizione, setFormDescrizione] = useState('')
  const [formQrSlug, setFormQrSlug] = useState('')
  const [formInfo, setFormInfo] = useState<InfoRow[]>([])
  const [formAnteprima, setFormAnteprima] = useState('')
  const [formFileImmagine, setFormFileImmagine] = useState<File | null>(null)
  const [caricamento, setCaricamento] = useState(false)

  // Fetch dell'opera in base allo slug
  useEffect(() => {
    if (!slug) return
    setMessaggi([])
    setInputTesto('')
    fetchOpera(slug).then(op => {
      if (!op) navigate('/chiesa')
      else {
        setOpera(op)
        setVisitati(prev => new Set(prev).add(slug))
      }
    })
  }, [slug])

  // Fetch nei form con i dati correnti dell'opera durante la modifica
  useEffect(() => {
    if (isEditMode && opera) {
      setFormTitolo(opera.titolo)
      setFormSottotitolo(opera.sottotitolo ?? '')
      setFormDescrizione(opera.descrizione)
      setFormQrSlug(opera.qr_slug)
      setFormInfo(opera.info.map(i => ({ nome: i.nome, valore: i.valore })))
      setFormAnteprima(opera.immagine)
      setFormFileImmagine(null)
    }
  }, [isEditMode])

  // Scrolla in basso all'arrivo di un nuovo messaggio
  useEffect(() => {
    fineMessaggi.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messaggi])

  // Resize chat
  useEffect(() => {
    function onMove(e: MouseEvent) {
      const nuova = ((window.innerWidth - e.clientX) / window.innerWidth) * 100
      setChatLarghezza(Math.max(25, Math.min(70, nuova)))
    }
    function onUp() { setIsDragging(false) }
    if (isDragging) {
      document.addEventListener('mousemove', onMove)
      document.addEventListener('mouseup', onUp)
    }
    return () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
  }, [isDragging])

  //* ------------------------------------------------------------------------------------------------
  //* Funzioni di utilità per gestione form, chat e interazione con API
  // Funzione per cambiare l'immagine nello state react
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setFormFileImmagine(file)
    setFormAnteprima(URL.createObjectURL(file))
  }

  // Fiunzioni per aggiunger/rimuovere/aggiornare le righe di info nel form di modifica
  function aggiungiInfo() {
    setFormInfo(prev => [...prev, { nome: '', valore: '' }])
  }

  function rimuoviInfo(idx: number) {
    setFormInfo(prev => prev.filter((_, i) => i !== idx))
  }

  function aggiornaInfo(idx: number, campo: 'nome' | 'valore', valore: string) {
    setFormInfo(prev => prev.map((r, i) => i === idx ? { ...r, [campo]: valore } : r))
  }

  // Funzione per salvare le modifiche dell'opera, con upload immagine se necessario
  async function salva() {
    if (!opera) return

    setCaricamento(true)

    try {
      let immaginePath = opera.immagine

      // Se fromFileImmagine = true, ho cambiato immagine, allora la carico con una post api 
      if (formFileImmagine) {
        const fd = new FormData()
        fd.append('immagine', formFileImmagine)
        const res = await fetch(`${BASE_URL}/api/upload`, { method: 'POST', body: fd })
        const data = await res.json()
        immaginePath = data.path
      }

      // Salvo le modifiche della nuova opera con una put api
      const aggiornata = await modificaOpera(opera.id, {
        titolo: formTitolo.trim(),
        sottotitolo: formSottotitolo.trim() || null,
        immagine: immaginePath,
        descrizione: formDescrizione,
        qr_slug: formQrSlug.trim(),
        mappa_x: opera.mappa_x,
        mappa_y: opera.mappa_y,
        info: formInfo.filter(r => r.nome.trim()),
      })

      // Dopo aver salvato, setto lo state dell'opera con i nuovi dati e esco dalla edit mode
      setOpera(aggiornata)
      setIsEditMode(false)

      // Se lo slug cambia navigo al nuovo url
      if (aggiornata.qr_slug !== slug) navigate(`/opera/${aggiornata.qr_slug}`)
    }
    finally {
      setCaricamento(false)
    }
  }

  // Funzione per inviare una domanda nella chat (con risposta domande generate o risposta generica)
  function invia(domanda: string, risposta?: string) {
    const rispostaBot = risposta ?? 'Risposta default generica'
    setMessaggi(prev => [...prev, { mittente: 'utente', testo: domanda }, { mittente: 'bot', testo: rispostaBot }])
    setInputTesto('')
  }

  // Se l'opera non esiste o è in caricamento, non renderizzo nulla 
  if (!opera) return null

  //* ------------------------------------------------------------------------------------------------
  //* Render 
  return (
    <>
      {/* Navbar */}
      <Navbar />

      <div className={`layout-contenitore${chatAperta ? ' chat-aperta' : ''}`}>
        {/* Pagina opera */}
        <div className="colonna-sinistra">
          <div className="pagina-opera">

            {/* Titolo e sottotitolo (con form se sono in edit mode) */}
            <div className="intestazione">
              {isEditMode ? (
                <>
                  <input
                    className="form-opera-titolo"
                    placeholder="Titolo..."
                    value={formTitolo}
                    onChange={e => setFormTitolo(e.target.value)}
                  />
                  <input
                    className="form-opera-sottotitolo"
                    placeholder="Sottotitolo... (opzionale)"
                    value={formSottotitolo}
                    onChange={e => setFormSottotitolo(e.target.value)}
                  />
                </>
              ) : (
                <>
                  <h1 className="titolo-opera">{opera.titolo}</h1>
                  <p className="sottotitolo">
                    {getInfo(opera, 'Periodo')} · {getInfo(opera, 'Autore')}
                  </p>
                </>
              )}
            </div>

            <hr className="separatore" />

            {/* Descrizione e immagine */}
            <div className="corpo">
              {/* Immaginge cliccabile che apre le cartelle per inserirne una nuova */}
              {isEditMode && (
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
              )}

              {/* Immagine */}
              <img
                className={`immagine-opera${isEditMode ? ' form-opera-img-cliccabile' : ''}`}
                src={isEditMode ? formAnteprima : opera.immagine}
                alt={opera.titolo}
                onClick={isEditMode ? () => fileInputRef.current?.click() : undefined}
                title={isEditMode ? 'Clicca per cambiare immagine' : undefined}
              />

              {/* Descrizione editabile con TipTap (EditorRichText) */}
              {isEditMode ? (
                <EditorRichText
                  value={formDescrizione}
                  onChange={setFormDescrizione}
                  placeholder="Descrizione..."
                  minHeight="200px"
                />
              ) : (
                <div className="descrizione" dangerouslySetInnerHTML={{ __html: opera.descrizione }} />
              )}
            </div>

            {/* Riquadro con le info principali (invisibile se lasciato vuoto)*/}
            {(isEditMode || opera.info.length > 0) && (
              <div className="riquadro-info">
                <h3 className="riquadro-titolo">Informazioni sull'opera</h3>

                {isEditMode ? (
                  <>
                    <table className="tabella-info">
                      <tbody>
                        {formInfo.map((riga, i) => (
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
                    {/* Slug — campo tecnico */}
                    <div className="form-opera-slug-area">
                      <span>Slug URL:</span>

                      <input
                        className="form-opera-slug-input"
                        value={formQrSlug}
                        onChange={e => setFormQrSlug(e.target.value)}
                        placeholder="es. cappella-san-benedetto"
                      />
                    </div>
                  </>
                ) : (
                  <table className="tabella-info">
                    <tbody>
                      {opera.info.map(i => (
                        <tr key={i.id}>
                          <td className="info-etichetta">{i.nome}</td>
                          <td className="info-valore">{i.valore}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* Bottoni salva/annulla */}
            {isEditMode && (
              <div className="form-opera-azioni">
                <button className="modal-btn-annulla" onClick={() => setIsEditMode(false)}>Annulla</button>
                <button className="modal-btn-accedi" onClick={salva} disabled={caricamento}>
                  {caricamento ? 'Salvataggio…' : 'Salva'}
                </button>
              </div>
            )}

            {/* Mappa planimetria */}
            {!isEditMode && (
              <div className="mappa-contenitore">
                <img className="mappa-immagine" src="/img/planimetria.png" alt="Planimetria della chiesa" />
                <svg className="mappa-svg" viewBox="0 0 190 100" preserveAspectRatio="none">
                  <polyline points="109,25  109,75" fill="none" stroke="black" strokeWidth="0.6" />
                  <line x1="119" y1="50" x2="109" y2="50" stroke="black" strokeWidth="0.6" />

                  {palliniSVG.map((p, i) => {
                    const isAttivo = slug === p.slug
                    const isVisitato = p.slug !== null && visitati.has(p.slug)
                    const fill = (isAttivo || isVisitato) ? '#47de83' : 'white'
                    return (
                      <g
                        key={i}
                        style={{ cursor: p.slug ? 'pointer' : 'default' }}
                        onClick={() => { if (p.slug) navigate(`/opera/${p.slug}`) }}
                      >
                        <circle cx={p.cx} cy={p.cy} r="2" fill={fill} stroke="black" strokeWidth="0.8" />
                        {isAttivo && <circle cx={p.cx} cy={p.cy} r="0.85" fill="white" />}
                      </g>
                    )
                  })}
                </svg>
              </div>
            )}

          </div>

          {/* Footer */}
          <Footer />

        </div>

        {/* Handle drag per ridimensionare la chat su desktop */}
        {chatAperta && (
          <div
            className={`resize-handle${isDragging ? ' dragging' : ''}`}
            onMouseDown={() => setIsDragging(true)}
          />
        )}

        {/* Chat */}
        {chatAperta && (
          <div className="pannello-chat" style={{ '--chat-larghezza': `${chatLarghezza}%` } as React.CSSProperties}>
            <div className="chat-intestazione">
              <span>Assistente AI</span>
              <button className="chat-chiudi" onClick={() => setChatAperta(false)}>✕</button>
            </div>

            <div className="chat-corpo">
              <div className="chat-domande-suggerite">
                <p className="chat-suggerite-titolo">Domande suggerite</p>
                {opera.domande.map((d, i) => (
                  <button key={i} className="chat-domanda-btn" onClick={() => invia(d.testo, d.risposta)}>
                    {d.testo}
                  </button>
                ))}
              </div>

              {messaggi.map((m, i) => (
                <div key={i} className={`chat-messaggio chat-messaggio-${m.mittente}`}>
                  {m.testo}
                </div>
              ))}
              <div ref={fineMessaggi} />
            </div>

            <div className="chat-input-area">
              <input
                className="chat-input"
                type="text"
                placeholder="Scrivi una domanda..."
                value={inputTesto}
                onChange={e => setInputTesto(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && inputTesto.trim()) invia(inputTesto.trim()) }}
              />

              <button className="chat-invia" onClick={() => { if (inputTesto.trim()) invia(inputTesto.trim()) }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Bottone chat (non visibile con chat aperta o in edit mode) */}
      {!chatAperta && !isEditMode && (
        <button className="bottone-chat" onClick={() => setChatAperta(true)}>
          <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      )}
    </>
  )
}

export default Opere
