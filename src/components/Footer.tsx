import { useState, useEffect } from 'react'
import "../style/Footer.css"
import { fetchInfoChiesa, fetchOrariApertura } from '../api'
import type { InfoChiesa, OrarioApertura } from '../api'
import { useAdmin } from '../AdminContext'

//* ----------------------------------------------------------------------------------------------------
//* Componente Footer 
function Footer() {
  // State 
  const { isAdmin, onApriAdmin, onLogout } = useAdmin()
  const [info, setInfo] = useState<InfoChiesa | null>(null)
  const [orari, setOrari] = useState<OrarioApertura[]>([])
  const [mostraConfermaLogout, setMostraConfermaLogout] = useState(false)

  // Effect per fetch del footer
  useEffect(() => {
    fetchInfoChiesa().then(setInfo)
    fetchOrariApertura().then(setOrari)
  }, [])

  //* --------------------------------------------------------------------------------------------------
  //* Render
  return (
    <footer className="footer">
      <div className="footer-contenuto">

        {/* Colonna info chiesa */}
        <div className="footer-colonna">
          <h3 className="footer-titolo">{info?.nome ?? ''}</h3>
          <p className="footer-riga">📍 {info?.indirizzo}</p>
          <p className="footer-riga">📞 {info?.telefono}</p>
          <p className="footer-riga">🗓 Inaugurata nel {info?.anno_inaugurazione}</p>
          <p className="footer-riga">📐 Stile architettonico {info?.stile?.toLowerCase()}</p>
          <p className="footer-riga">🏛 Provincia di {info?.provincia}</p>
        </div>

        {/* Colonna orari */}
        <div className="footer-colonna">
          <h3 className="footer-titolo">Orari di apertura</h3>
          <table className="footer-orari-tabella">
            <tbody>
              {orari.map(({ giorno, ore }) => (
                <tr key={giorno}>
                  <td className="footer-giorno">{giorno}</td>
                  <td className="footer-ore">{ore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* Copyright */}
      <p className="footer-copyright">© {new Date().getFullYear()} Santuario della Madonna Miracolosa – Taggia</p>

      {/* Bottone accesso admin o logout */}
      {isAdmin ? (
        <button className="footer-admin-link" onClick={() => setMostraConfermaLogout(true)}>Logout</button>
      ) : (
        <button className="footer-admin-link" onClick={onApriAdmin}>Accesso amministratori</button>
      )}

      {/* Modal conferma logout */}
      {mostraConfermaLogout && (
        <div className="modal-overlay" onClick={() => setMostraConfermaLogout(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h2 className="modal-titolo">Conferma logout</h2>
            <p style={{ textAlign: 'center', color: '#5a4a3a', margin: '0.5rem 0 1.2rem' }}>
              Sei sicuro di voler uscire dalla modalità amministratore?
            </p>
            <div className="modal-bottoni">
              <button className="modal-btn-annulla" onClick={() => setMostraConfermaLogout(false)}>Annulla</button>
              <button className="modal-btn-accedi" onClick={() => { onLogout(); setMostraConfermaLogout(false) }}>Logout</button>
            </div>
          </div>
        </div>
      )}
    </footer>
  )
}

export default Footer
