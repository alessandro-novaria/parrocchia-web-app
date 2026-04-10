import { useState, useEffect } from 'react'
import "../style/Footer.css"
import { fetchInfoChiesa, fetchOrariApertura } from '../api'
import type { InfoChiesa, OrarioApertura } from '../api'
import { useAdmin } from '../AdminContext'

function Footer() {
  const { onApriAdmin } = useAdmin()
  const [info, setInfo] = useState<InfoChiesa | null>(null)
  const [orari, setOrari] = useState<OrarioApertura[]>([])

  useEffect(() => {
    fetchInfoChiesa().then(setInfo)
    fetchOrariApertura().then(setOrari)
  }, [])

  return (
    <footer className="footer">
      <div className="footer-contenuto">

        <div className="footer-colonna">
          <h3 className="footer-titolo">{info?.nome ?? ''}</h3>
          <p className="footer-riga">📍 {info?.indirizzo}</p>
          <p className="footer-riga">📞 {info?.telefono}</p>
          <p className="footer-riga">🗓 Inaugurata nel {info?.anno_inaugurazione}</p>
          <p className="footer-riga">📐 Stile architettonico {info?.stile?.toLowerCase()}</p>
          <p className="footer-riga">🏛 Provincia di {info?.provincia}</p>
        </div>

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
      <p className="footer-copyright">© {new Date().getFullYear()} Santuario della Madonna Miracolosa – Taggia</p>
      <button className="footer-admin-link" onClick={onApriAdmin}>Accesso amministratori</button>
    </footer>
  )
}

export default Footer
