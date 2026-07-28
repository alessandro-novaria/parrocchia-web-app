import { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { inviaChat, fetchOpera } from '../api'
import type { MessaggioChat } from '../api'
import { useAdmin } from '../AdminContext'
import '../style/Chatbot.css'

type Messaggio = { mittente: 'utente' | 'bot'; testo: string }

interface Props {
  slugOpera?: string
  slugAttivita?: string
}

function Chatbot({ slugOpera, slugAttivita }: Props) {
  const { isEditMode } = useAdmin()
  const [chatAperta, setChatAperta] = useState(false)
  const [panAperto, setPanAperto] = useState(false)
  const [messaggi, setMessaggi] = useState<Messaggio[]>([])
  const [inputTesto, setInputTesto] = useState('')
  const [caricamentoChat, setCaricamentoChat] = useState(false)
  const [domande, setDomande] = useState<string[]>([])
  const fineMessaggi = useRef<HTMLDivElement>(null)

  function apri() {
    setChatAperta(true)
    requestAnimationFrame(() => requestAnimationFrame(() => setPanAperto(true)))
  }

  function chiudi() {
    setPanAperto(false)
    setTimeout(() => setChatAperta(false), 350)
  }

  const { pathname } = useLocation()

  useEffect(() => {
    setMessaggi([])
    setInputTesto('')
    setPanAperto(false)
    setChatAperta(false)
    setDomande([])
  }, [pathname])

  useEffect(() => {
    if (!slugOpera) return
    fetchOpera(slugOpera).then(opera => {
      if (opera) setDomande(opera.domande.map(d => d.testo))
    })
  }, [slugOpera])

  useEffect(() => {
    fineMessaggi.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messaggi])

  async function invia(domanda: string) {
    if (caricamentoChat) return
    const nuoviMessaggi: Messaggio[] = [...messaggi, { mittente: 'utente', testo: domanda }]
    setMessaggi(nuoviMessaggi)
    setInputTesto('')
    setCaricamentoChat(true)
    try {
      const history: MessaggioChat[] = nuoviMessaggi.slice(0, -1).map(m => ({
        role: m.mittente === 'utente' ? 'user' : 'model',
        text: m.testo,
      }))
      const risposta = await inviaChat(domanda, history, slugOpera, slugAttivita)
      setMessaggi(prev => [...prev, { mittente: 'bot', testo: risposta }])
    }
    catch {
      setMessaggi(prev => [...prev, { mittente: 'bot', testo: 'Si è verificato un errore. Riprova.' }])
    }
    finally {
      setCaricamentoChat(false)
    }
  }

  if (isEditMode) return null

  return (
    <>
      {chatAperta && (
        <div className={`pannello-chat${panAperto ? ' aperto' : ''}`}>
          <div className="chat-intestazione">
            <div>
              <span>Assistente AI</span>
              <p className="chat-intestazione-nota">Ciao, sono qui per guidarti tra le opere e la storia della chiesa.
                Le mie risposte si basano solo su ciò che trovi in questo sito.</p>
            </div>
            <button className="chat-chiudi" onClick={chiudi}>✕</button>
          </div>

          <div className="chat-corpo">
            {domande.length > 0 && (
              <div className="chat-domande-suggerite">
                <p className="chat-suggerite-titolo">Domande suggerite</p>
                {domande.map((d, i) => (
                  <button key={i} className="chat-domanda-btn" onClick={() => invia(d)}>
                    {d}
                  </button>
                ))}
              </div>
            )}
            {messaggi.map((m, i) => (
              <div key={i} className={`chat-messaggio chat-messaggio-${m.mittente}`}>
                {m.testo}
              </div>
            ))}
            {caricamentoChat && (
              <div className="chat-messaggio chat-messaggio-bot">...</div>
            )}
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

      {!chatAperta && (
        <button className="bottone-chat" onClick={apri}>
          <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      )}
    </>
  )
}

export default Chatbot
