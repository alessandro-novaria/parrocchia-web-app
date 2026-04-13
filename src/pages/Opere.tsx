import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import '../style/Opere.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { fetchOpera, getInfo } from '../api'
import type { Opera } from '../api'

// Definisce la fomra del messaggio nella chat: chi lo manda e il testo
type Messaggio = { mittente: 'utente' | 'bot'; testo: string }

const palliniSVG = [
  { cx: 109, cy: 25, slug: 'cappella-san-benedetto-revelli' },
  { cx: 121, cy: 50, slug: null },
  { cx: 109, cy: 75, slug: 'cappella-santi-andrea-giuseppe-eligio' },
]

function Opere() {
  // Lo slug dell'opera da mostrare, preso dall'URL
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()

  // Stato dell'opera, della chat e dei messaggi
  const [opera, setOpera] = useState<Opera | null>(null)
  const [chatAperta, setChatAperta] = useState(false)
  const [chatLarghezza, setChatLarghezza] = useState(50)
  const [isDragging, setIsDragging] = useState(false)
  const [messaggi, setMessaggi] = useState<Messaggio[]>([])
  const [inputTesto, setInputTesto] = useState('')
  const [visitati, setVisitati] = useState<Set<string>>(new Set())
  const fineMessaggi = useRef<HTMLDivElement>(null)

  /* Carico i dati dell'opera quando cambia lo slug, puliso prima la chat, 
  faccio la fetch, se l'opera non esiste ritorno la pagina chiesa, altrimenti 
  salvo l'opera e la segno come visitata per i pallini sulla mappa */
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

  function invia(domanda: string, risposta?: string) {
    const rispostaBot = risposta ?? "Risposta default generica"
    setMessaggi(prev => [...prev, { mittente: 'utente', testo: domanda }, { mittente: 'bot', testo: rispostaBot }])
    setInputTesto('')
  }

  if (!opera) return null

  return (
    <>
      <Navbar />

      <div className={`layout-contenitore${chatAperta ? ' chat-aperta' : ''}`}>

        {/* -------------------- PAGINA OPERA -------------------- */}
        <div className="colonna-sinistra">
          <div className="pagina-opera">

            {/* Titolo e sottotitolo */}
            <div className="intestazione">
              <h1 className="titolo-opera">{opera.titolo}</h1>
              <p className="sottotitolo">
                {getInfo(opera, 'Periodo')} · {getInfo(opera, 'Autore')}
              </p>
            </div>

            <hr className="separatore" />

            {/* Descrizione e immagine */}
            <div className="corpo">
              <img className="immagine-opera" src={opera.immagine} alt={opera.titolo} />
              <div className="descrizione" dangerouslySetInnerHTML={{ __html: opera.descrizione }} />
            </div>

            {/* Riquadro con le info principali */}
            <div className="riquadro-info">
              <h3 className="riquadro-titolo">Informazioni sull'opera</h3>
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
            </div>

            {/* -------------------- MAPPA -------------------- */}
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

          </div>

          {/* -------------------- FOOTER -------------------- */}
          <Footer />

        </div>

        {/* Handle drag per ridimensionare - solo su desktop */}
        {chatAperta && (
          <div
            className={`resize-handle${isDragging ? ' dragging' : ''}`}
            onMouseDown={() => setIsDragging(true)}
          />
        )}

        {/* -------------------- CHAT -------------------- */}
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

      {/* Bottone chat (sempre visibile, fuori dal layout) */}
      {!chatAperta && (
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
