import { useState } from 'react'
import './Home.css'
import './Attivita.css'

interface AttivitaItem {
  titolo: string
  icona: string
  quando: string
  chi: string
  descrizione: string
}

interface Props {
  attivita: AttivitaItem[]
  isAdmin: boolean
  onEliminaAttivita: (index: number) => void
  onAggiungiAttivita: () => void
  onHome: () => void
  onVaiChiesa: () => void
  onVaiAttivita: () => void
  onApriAdmin: () => void
}

function Attivita({ attivita, isAdmin, onEliminaAttivita, onAggiungiAttivita, onHome, onVaiChiesa, onVaiAttivita, onApriAdmin }: Props) {
  const [menuAperto, setMenuAperto] = useState(false)
  const [confermaElimina, setConfermaElimina] = useState<number | null>(null)

  return (
    <>
      {/* -------------------- NAVBAR -------------------- */}
      <nav className="navbar">
        <div className="navbar-logo">
          <button className="navbar-home-btn" onClick={onHome}>
            <img src="/img/logo1.png" alt="Logo" className="navbar-logo-img" />
            <span className="navbar-titolo">
              Santuario della<br />Madonna Miracolosa
            </span>
          </button>
        </div>
        <div className="navbar-voci">
          <button className="navbar-voce-btn" onClick={onHome}>Home</button>
          <button className="navbar-voce-btn" onClick={onVaiChiesa}>Chiesa</button>
          <button className="navbar-voce-btn attiva" onClick={onVaiAttivita}>Attività</button>
        </div>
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
        <button className="menu-voce" onClick={() => { onHome(); setMenuAperto(false) }}>Home</button>
        <button className="menu-voce" onClick={() => { onVaiChiesa(); setMenuAperto(false) }}>Cappelle</button>
        <button className="menu-voce attiva" onClick={() => { onVaiAttivita(); setMenuAperto(false) }}>Attività</button>
      </div>

      {/* -------------------- INTESTAZIONE -------------------- */}
      <div className="chiesa-header">
        <h1 className="chiesa-header-titolo">Attività parrocchiali</h1>
        <p className="chiesa-header-sottotitolo">Chiesa Parrocchiale dei Santi Giacomo e Filippo · Taggia</p>
      </div>

      {/* -------------------- CARDS -------------------- */}
      <div className="attivita-lista">
        {attivita.map((a, i) => (
          <div key={i} className="attivita-card">
            {isAdmin && (
              <button className="card-elimina-btn" onClick={() => setConfermaElimina(i)} title="Elimina attività">✕</button>
            )}
            <div className="attivita-card-icona">{a.icona}</div>
            <div className="attivita-card-corpo">
              <h2 className="attivita-card-titolo">{a.titolo}</h2>
              <div className="attivita-card-meta">
                <span>🗓 {a.quando}</span>
                <span>👤 {a.chi}</span>
              </div>
              <p className="attivita-card-descrizione">{a.descrizione}</p>
            </div>
          </div>
        ))}
        {isAdmin && (
          <button className="attivita-card attivita-card-aggiungi" onClick={onAggiungiAttivita}>
            <span className="card-aggiungi-plus">+</span>
          </button>
        )}
      </div>

      {/* -------------------- CONFERMA ELIMINA -------------------- */}
      {confermaElimina !== null && (
        <div className="conferma-overlay" onClick={() => setConfermaElimina(null)}>
          <div className="conferma-box" onClick={e => e.stopPropagation()}>
            <p className="conferma-messaggio">Sicuro di voler eliminare l'attività?</p>
            <div className="conferma-bottoni">
              <button className="conferma-btn-no" onClick={() => setConfermaElimina(null)}>No</button>
              <button className="conferma-btn-si" onClick={() => { onEliminaAttivita(confermaElimina); setConfermaElimina(null) }}>Sì</button>
            </div>
          </div>
        </div>
      )}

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
    </>
  )
}

export default Attivita
