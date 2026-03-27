import { useRef, useEffect } from 'react'
import './Capelle.css'
import Navbar from './Components/Navbar'
import type { Messaggio } from './App'

const palliniSVG = [
  { cx: 109, cy: 25, operaIndex: 0 },
  { cx: 121, cy: 50, operaIndex: -1 },
  { cx: 109, cy: 75, operaIndex: 1 },
]

interface Props {
  opera: {
    titolo: string
    autore: string
    periodo: string
    anno: string
    dimensioni: string
    ubicazione: string
    descrizione: string
    immagine: string
    domande: { testo: string; risposta: string }[]
  }
  operaAttiva: number
  onCambiaOpera: (i: number) => void
  visitati: Set<number>
  chatAperta: boolean
  onApriChat: () => void
  onChiudiChat: () => void
  chatLarghezza: number
  onResizeStart: () => void
  isDragging: boolean
  messaggi: Messaggio[]
  inputTesto: string
  onInputChange: (v: string) => void
  onInvia: (domanda: string, risposta?: string) => void
  onHome: () => void
  onVaiChiesa: () => void
  onVaiAttivita: () => void
  onApriAdmin: () => void
}

function Capelle({ opera, operaAttiva, onCambiaOpera, visitati, chatAperta, onApriChat, onChiudiChat, chatLarghezza, onResizeStart, isDragging, messaggi, inputTesto, onInputChange, onInvia, onHome, onVaiChiesa, onVaiAttivita, onApriAdmin }: Props) {
  const fineMessaggi = useRef<HTMLDivElement>(null)

  /* Scrolla in basso quando arriva un nuovo messaggio */
  useEffect(() => {
    fineMessaggi.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messaggi])

  return (
    <>
      <Navbar
        onHome={onHome}
        onVaiChiesa={onVaiChiesa}
        onVaiAttivita={onVaiAttivita}
        paginaAttiva="opera"
      />

      <div className={`layout-contenitore${chatAperta ? ' chat-aperta' : ''}`}>

        {/* -------------------- PAGINA OPERA -------------------- */}
        <div className="colonna-sinistra">
          <div className="pagina-opera">

            {/* Titolo e sottotitolo */}
            <div className="intestazione">
              <h1 className="titolo-opera">{opera.titolo}</h1>
              <p className="sottotitolo">
                {opera.periodo} · {opera.autore}
              </p>
            </div>

            <hr className="separatore"/>

            {/* Descrizione e immagine */}
            <div className="corpo">
              <img className="immagine-opera" src={opera.immagine} alt={opera.titolo}/>
              <p className="descrizione">{opera.descrizione}</p>
            </div>

            {/* Riquadro con le info principali */}
            <div className="riquadro-info">
              <h3 className="riquadro-titolo">Informazioni sull'opera</h3>
              <table className="tabella-info">
                <tbody>
                  <tr>
                    <td className="info-etichetta">Autore</td>
                    <td className="info-valore">{opera.autore}</td>
                  </tr>
                  <tr>
                    <td className="info-etichetta">Anno</td>
                    <td className="info-valore">{opera.anno}</td>
                  </tr>
                  <tr>
                    <td className="info-etichetta">Periodo</td>
                    <td className="info-valore">{opera.periodo}</td>
                  </tr>
                  <tr>
                    <td className="info-etichetta">Dimensioni</td>
                    <td className="info-valore">{opera.dimensioni}</td>
                  </tr>
                  <tr>
                    <td className="info-etichetta">Ubicazione</td>
                    <td className="info-valore">{opera.ubicazione}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* -------------------- MAPPA -------------------- */}
            <div className="mappa-contenitore">
              <img className="mappa-immagine" src="public/img/planimetria.png" alt="Planimetria della chiesa" />
              <svg className="mappa-svg" viewBox="0 0 190 100" preserveAspectRatio="none">
                <polyline points="109,25  109,75" fill="none" stroke="black" strokeWidth="0.6" />
                <line x1="119" y1="50" x2="109" y2="50" stroke="black" strokeWidth="0.6" />

                {palliniSVG.map((p, i) => {
                  const isAttivo = operaAttiva === p.operaIndex
                  const isVisitato = p.operaIndex >= 0 && visitati.has(p.operaIndex)
                  const fill = (isAttivo || isVisitato) ? '#47de83' : 'white'
                  return (
                    <g
                      key={i}
                      style={{ cursor: p.operaIndex >= 0 ? 'pointer' : 'default' }}
                      onClick={() => { if (p.operaIndex >= 0) onCambiaOpera(p.operaIndex) }}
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
          <footer className="footer">
            <div className="footer-contenuto">

              <div className="footer-colonna">
                <h3 className="footer-titolo">Chiesa Parrocchiale<br />dei Santi Giacomo e Filippo</h3>
                <p className="footer-riga">📍 Via Cardinal Gastaldi, 18018 Taggia IM</p>
                <p className="footer-riga">📞 0184 475176</p>
                <p className="footer-riga">🗓 Inaugurata nel 1675</p>
                <p className="footer-riga">📐 Stile architettonico romanico</p>
                <p className="footer-riga">🏛 Provincia di Imperia</p>
              </div>

              <div className="footer-colonna">
                <h3 className="footer-titolo">Orari di apertura</h3>
                <table className="footer-orari-tabella">
                  <tbody>
                    {[
                      ['Lunedì',    '06:30 – 18:30'],
                      ['Martedì',   '06:30 – 18:30'],
                      ['Mercoledì', '06:30 – 18:30'],
                      ['Giovedì',   '06:30 – 18:30'],
                      ['Venerdì',   '06:30 – 18:30'],
                      ['Sabato',    '06:30 – 18:30'],
                      ['Domenica',  '08:30 – 18:30'],
                    ].map(([giorno, ore]) => (
                      <tr key={giorno}>
                        <td className="footer-giorno">{giorno}</td>
                        <td className="footer-ore">{ore}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
            <p className="footer-copyright">© {new Date().getFullYear()} Santuario della Madonna Miracolosa – Taggia</p>
            <button className="footer-admin-link" onClick={onApriAdmin}>Accesso amministratori</button>
          </footer>

        </div>

        {/* Handle drag per ridimensionare - solo su desktop */}
        {chatAperta && (
          <div
            className={`resize-handle${isDragging ? ' dragging' : ''}`}
            onMouseDown={onResizeStart}
          />
        )}

        {/* -------------------- CHAT -------------------- */}
        {chatAperta && (
          <div className="pannello-chat" style={{ '--chat-larghezza': `${chatLarghezza}%` } as React.CSSProperties}>
            <div className="chat-intestazione">
              <span>Assistente AI</span>
              <button className="chat-chiudi" onClick={onChiudiChat}>✕</button>
            </div>

            <div className="chat-corpo">
              <div className="chat-domande-suggerite">
                <p className="chat-suggerite-titolo">Domande suggerite</p>
                {opera.domande.map((d, i) => (
                  <button key={i} className="chat-domanda-btn" onClick={() => onInvia(d.testo, d.risposta)}>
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
                onChange={e => onInputChange(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && inputTesto.trim()) onInvia(inputTesto.trim()) }}
              />
              <button className="chat-invia" onClick={() => { if (inputTesto.trim()) onInvia(inputTesto.trim()) }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Bottone chat (sempre visibile, fuori dal layout) */}
      {!chatAperta && (
        <button className="bottone-chat" onClick={onApriChat}>
          <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        </button>
      )}
    </>
  )
}

export default Capelle