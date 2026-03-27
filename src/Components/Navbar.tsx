import { useState } from 'react'
import '../Style/Navbar.css'

interface Props {
  onHome: () => void
  onVaiChiesa: () => void
  onVaiAttivita: () => void
  paginaAttiva: 'home' | 'chiesa' | 'attivita' | 'opera'
}

function Navbar({ onHome, onVaiChiesa, onVaiAttivita, paginaAttiva }: Props) {
  const [menuAperto, setMenuAperto] = useState(false)

  return (
    <>
      <nav className="navbar">
        {/* Logo e titolo */}
        <div className="navbar-logo">
          <button className="navbar-home-btn" onClick={onHome}>
            <img src="/img/logo1.png" alt="Logo" className="navbar-logo-img" />
            <span className="navbar-titolo">
              Santuario della<br />Madonna Miracolosa
            </span>
          </button>
        </div>

        {/* Voci navbar */}
        <div className="navbar-voci">
          <button className={`navbar-voce-btn${paginaAttiva === 'home' ? ' attiva' : ''}`} onClick={onHome}>Home</button>
          <button className={`navbar-voce-btn${paginaAttiva === 'chiesa' || paginaAttiva === 'opera' ? ' attiva' : ''}`} onClick={onVaiChiesa}>Chiesa</button>
          <button className={`navbar-voce-btn${paginaAttiva === 'attivita' ? ' attiva' : ''}`} onClick={onVaiAttivita}>Attività</button>
        </div>

        {/* Hamburger menu per mobile */}
        <button className="navbar-hamburger" onClick={() => setMenuAperto(true)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
      </nav>

      {/* Menu laterale mobile */}
      {menuAperto && <div className="menu-overlay" onClick={() => setMenuAperto(false)} />}
      <div className={`menu-laterale${menuAperto ? ' aperto' : ''}`}>
        <button className="menu-chiudi" onClick={() => setMenuAperto(false)}>✕</button>
        <button className={`menu-voce${paginaAttiva === 'home' ? ' attiva' : ''}`} onClick={() => { onHome(); setMenuAperto(false) }}>Home</button>
        <button className={`menu-voce${paginaAttiva === 'chiesa' || paginaAttiva === 'opera' ? ' attiva' : ''}`} onClick={() => { onVaiChiesa(); setMenuAperto(false) }}>Cappelle</button>
        <button className={`menu-voce${paginaAttiva === 'attivita' ? ' attiva' : ''}`} onClick={() => { onVaiAttivita(); setMenuAperto(false) }}>Attività</button>
      </div>
    </>
  )
}

export default Navbar
