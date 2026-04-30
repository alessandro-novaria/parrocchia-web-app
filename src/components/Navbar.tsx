import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import '../style/Navbar.css'
import { useAdmin } from '../AdminContext'

//* ------------------------------------------------------------------------------------------------
//* Componente Navbar
function Navbar() {
  // State, navigate e location
  const [menuAperto, setMenuAperto] = useState(false)
  const { logoChiesa } = useAdmin()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // Determino la pagina attiva per evidenziare la voce corrispondente della navbar
  const paginaAttiva =
    pathname === '/' ? 'home' :
      pathname.startsWith('/opera') ? 'opera' :
        pathname.startsWith('/attivita') ? 'attivita' :
          pathname.slice(1)

  //* ------------------------------------------------------------------------------------------------
  //* Render
  return (
    <>
      <nav className="navbar">
        {/* Logo e titolo */}
        <div className="navbar-logo">
          <button className="navbar-home-btn" onClick={() => navigate('/')}>
            <img
              src={logoChiesa?.percorso ?? '/img/logo1.png'}
              alt="Logo"
              className="navbar-logo-img"
              style={logoChiesa?.dimensione ? { width: logoChiesa.dimensione + 'px', height: 'auto', maxWidth: 'none' } : undefined}
              onError={e => (e.currentTarget.src = '/img/logo1.png')}
            />
            {logoChiesa
              ? (logoChiesa.nome ? <span className="navbar-titolo" style={logoChiesa.dimensione_nome ? { fontSize: logoChiesa.dimensione_nome + 'px' } : undefined}>{logoChiesa.nome}</span> : null)
              : <span className="navbar-titolo">Santuario della<br />Madonna Miracolosa</span>
            }
          </button>
        </div>

        {/* Voci navbar */}
        <div className="navbar-voci">
          <button className={`navbar-voce-btn${paginaAttiva === 'home' ? ' attiva' : ''}`} onClick={() => navigate('/')}>Home</button>
          <button className={`navbar-voce-btn${paginaAttiva === 'chiesa' || paginaAttiva === 'opera' ? ' attiva' : ''}`} onClick={() => navigate('/chiesa')}>Chiesa</button>
          <button className={`navbar-voce-btn${paginaAttiva === 'attivita' ? ' attiva' : ''}`} onClick={() => navigate('/attivita')}>Attività</button>
        </div>

        {/* Hamburger menu per mobile */}
        <button className="navbar-hamburger" onClick={() => setMenuAperto(true)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </nav>

      {/* Menu laterale mobile */}
      {menuAperto && <div className="menu-overlay" onClick={() => setMenuAperto(false)} />}
      <div className={`menu-laterale${menuAperto ? ' aperto' : ''}`}>
        <button className="menu-chiudi" onClick={() => setMenuAperto(false)}>✕</button>
        <button className={`menu-voce${paginaAttiva === 'home' ? ' attiva' : ''}`} onClick={() => { navigate('/'); setMenuAperto(false) }}>Home</button>
        <button className={`menu-voce${paginaAttiva === 'chiesa' || paginaAttiva === 'opera' ? ' attiva' : ''}`} onClick={() => { navigate('/chiesa'); setMenuAperto(false) }}>Chiesa</button>
        <button className={`menu-voce${paginaAttiva === 'attivita' ? ' attiva' : ''}`} onClick={() => { navigate('/attivita'); setMenuAperto(false) }}>Attività</button>
      </div>
    </>
  )
}

export default Navbar
