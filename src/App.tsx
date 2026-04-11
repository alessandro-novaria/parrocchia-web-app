import { useState, useEffect } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import './style/App.css'
import Home from './pages/Home'
import PaginaFormHome from './pages/PaginaFormHome'
import Chiesa from './pages/Chiesa'
import PaginaFormChiesa from './pages/PaginaFormChiesa'
import Attivita from './pages/Attivita'
import PaginaFormAttivita from './pages/PaginaFormAttivita'
import Opere from './pages/Opere'
import PaginaFormOpera from './pages/PaginaFormOpera'
import { AdminContext, useAdmin } from './AdminContext'
import { loginAdmin } from './api'

/* Scrolla in cima ad ogni cambio di pagina */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

/* Pulsante matita admin — contestuale alla pagina corrente */
function MatitaBtn() {
  const location = useLocation()
  const navigate = useNavigate()
  const { isAdmin } = useAdmin()

  // Non mostrare sulle pagine di modifica o creazione
  const isEditPage = location.pathname === '/modifica' || /\/(modifica|nuova)$/.test(location.pathname)
  if (!isAdmin || isEditPage) return null

  function handleClick() {
    const path = location.pathname
    if (path === '/') { navigate('/modifica'); return }
    if (path === '/chiesa') { navigate('/chiesa/modifica'); return }
    if (path === '/attivita') { navigate('/attivita/modifica'); return }
    const operaMatch = path.match(/^\/opera\/([^/]+)$/)
    if (operaMatch) { navigate(`/opera/${operaMatch[1]}/modifica`); return }
  }

  return (
    <button className="matita-btn" title="Modifica pagina" onClick={handleClick}>
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7a5a5a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    </button>
  )
}

function App() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [mostraLogin, setMostraLogin] = useState(false)
  const [loginUtente, setLoginUtente] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginErrore, setLoginErrore] = useState(false)

  async function handleLogin() {
    const ok = await loginAdmin(loginUtente, loginPassword)
    if (ok) {
      setIsAdmin(true)
      setMostraLogin(false)
      setLoginErrore(false)
      setLoginUtente('')
      setLoginPassword('')
    } else {
      setLoginErrore(true)
    }
  }

  return (
    <AdminContext.Provider value={{ isAdmin, onApriAdmin: () => setMostraLogin(true) }}>
      <ScrollToTop />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/modifica" element={<PaginaFormHome />} />
        <Route path="/chiesa" element={<Chiesa />} />
        <Route path="/chiesa/modifica" element={<PaginaFormChiesa />} />
        <Route path="/attivita" element={<Attivita />} />
        <Route path="/attivita/modifica" element={<PaginaFormAttivita />} />
        <Route path="/opera/nuova" element={<PaginaFormOpera />} />
        <Route path="/opera/:slug/modifica" element={<PaginaFormOpera />} />
        <Route path="/opera/:slug" element={<Opere />} />
      </Routes>

      {/* Modal login — sovrapposto a qualsiasi pagina */}
      {mostraLogin && (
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
      )}

      {/* Bottone matita admin — sovrapposto a qualsiasi pagina */}
      <MatitaBtn />
    </AdminContext.Provider>
  )
}

export default App
