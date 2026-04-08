import { useState, useEffect } from 'react'
import './style/App.css'
import Home from './pages/Home'
import Chiesa from './pages/Chiesa'
import Attivita from './pages/Attivita'
import Opere from './pages/Opere'
import { fetchOpere, fetchAttivita } from './api'
import type { Opera, Attivita as AttivitaType } from './api'

export type Messaggio = { mittente: 'utente' | 'bot', testo: string }

/* -------------------- APP -------------------- */
function App() {
  const [pagina, setPagina] = useState<'home' | 'chiesa' | 'opera' | 'attivita'>('home')
  const [operaAttiva, setOperaAttiva] = useState(0)
  const [chatAperta, setChatAperta] = useState(false)
  const [chatLarghezza, setChatLarghezza] = useState(50)
  const [isDragging, setIsDragging] = useState(false)
  const [messaggi, setMessaggi] = useState<Messaggio[]>([])
  const [inputTesto, setInputTesto] = useState('')
  const [visitati, setVisitati] = useState<Set<number>>(new Set())
  const [opere, setOpere] = useState<Opera[]>([])
  const [attivita, setAttivita] = useState<AttivitaType[]>([])

  const [isAdmin, setIsAdmin] = useState(false)
  const [mostraLogin, setMostraLogin] = useState(false)
  const [loginUtente, setLoginUtente] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginErrore, setLoginErrore] = useState(false)

  function handleLogin() {
    if (loginUtente === 'a' && loginPassword === 'n') {
      setIsAdmin(true)
      setMostraLogin(false)
      setLoginErrore(false)
      setLoginUtente('')
      setLoginPassword('')
    } else {
      setLoginErrore(true)
    }
  }

  function renderModal() {
    return (
      <div className="modal-overlay" onClick={() => { setMostraLogin(false); setLoginErrore(false) }}>
        <div className="modal-box" onClick={e => e.stopPropagation()}>
          <h2 className="modal-titolo">Accesso amministratori</h2>
          <input
            className="modal-campo"
            type="text"
            placeholder="Nome utente"
            value={loginUtente}
            onChange={e => setLoginUtente(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleLogin() }}
          />
          <input
            className="modal-campo"
            type="password"
            placeholder="Password"
            value={loginPassword}
            onChange={e => setLoginPassword(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleLogin() }}
          />
          {loginErrore && <p className="modal-errore">Credenziali non valide.</p>}
          <div className="modal-bottoni">
            <button className="modal-btn-annulla" onClick={() => { setMostraLogin(false); setLoginErrore(false) }}>Annulla</button>
            <button className="modal-btn-accedi" onClick={handleLogin}>Accedi</button>
          </div>
        </div>
      </div>
    )
  }

  function renderMatita() {
    return (
      <button className="matita-btn" title="Modifica pagina">
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7a5a5a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      </button>
    )
  }

  /* Carica opere e attività dal server all'avvio */
  useEffect(() => {
    fetchOpere().then(setOpere)
    fetchAttivita().then(setAttivita)
  }, [])

  /* Torna sempre in cima quando si cambia pagina */
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pagina])

  /* Resetta la chat e torna in cima quando si cambia opera */
  useEffect(() => {
    setMessaggi([])
    setInputTesto('')
    window.scrollTo(0, 0)
  }, [operaAttiva])

  /* Segna la cappella come visitata quando è attiva */
  useEffect(() => {
    if (pagina === 'opera') {
      setVisitati(prev => new Set(prev).add(operaAttiva))
    }
  }, [operaAttiva, pagina])

  /* Resize della chat solo su desktop */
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

  /* -------------------- ROUTING -------------------- */
  if (pagina === 'home') return (
    <>
      <Home
        onVaiChiesa={() => setPagina('chiesa')}
        onHome={() => setPagina('home')}
        onVaiAttivita={() => setPagina('attivita')}
        onApriAdmin={() => setMostraLogin(true)}
      />
      {mostraLogin && renderModal()}
      {isAdmin && renderMatita()}
    </>
  )

  if (pagina === 'chiesa') return (
    <>
      <Chiesa
        opere={opere}
        onApriOpera={(i) => { setOperaAttiva(i); setPagina('opera') }}
        onHome={() => setPagina('home')}
        onVaiChiesa={() => setPagina('chiesa')}
        onVaiAttivita={() => setPagina('attivita')}
        onApriAdmin={() => setMostraLogin(true)}
        isAdmin={isAdmin}
        onEliminaOpera={(i) => setOpere((prev: Opera[]) => prev.filter((_: Opera, idx: number) => idx !== i))}
        onAggiungiOpera={() => { }}
      />
      {mostraLogin && renderModal()}
      {isAdmin && renderMatita()}
    </>
  )

  if (pagina === 'attivita') return (
    <>
      <Attivita
        attivita={attivita}
        isAdmin={isAdmin}
        onEliminaAttivita={(i) => setAttivita((prev: AttivitaType[]) => prev.filter((_: AttivitaType, idx: number) => idx !== i))}
        onAggiungiAttivita={() => { }}
        onHome={() => setPagina('home')}
        onVaiChiesa={() => setPagina('chiesa')}
        onVaiAttivita={() => setPagina('attivita')}
        onApriAdmin={() => setMostraLogin(true)}
      />
      {mostraLogin && renderModal()}
      {isAdmin && renderMatita()}
    </>
  )

  return (
    <>
      <Opere
        opera={opere[operaAttiva]}
        operaAttiva={operaAttiva}
        onCambiaOpera={(i) => { setOperaAttiva(i); setChatAperta(false) }}
        visitati={visitati}
        chatAperta={chatAperta}
        onApriChat={() => setChatAperta(true)}
        onChiudiChat={() => setChatAperta(false)}
        chatLarghezza={chatLarghezza}
        onResizeStart={() => setIsDragging(true)}
        isDragging={isDragging}
        messaggi={messaggi}
        inputTesto={inputTesto}
        onInputChange={setInputTesto}
        onInvia={invia}
        onHome={() => setPagina('home')}
        onVaiChiesa={() => setPagina('chiesa')}
        onVaiAttivita={() => setPagina('attivita')}
        onApriAdmin={() => setMostraLogin(true)}
      />
      {mostraLogin && renderModal()}
      {isAdmin && renderMatita()}
    </>
  )
}

export default App