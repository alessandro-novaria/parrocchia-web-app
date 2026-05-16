import { useState, useEffect } from 'react'
import "../style/Footer.css"
import { fetchInfoChiesa, fetchOrariApertura } from '../api'
import type { InfoChiesa, OrarioApertura } from '../api'
import { useAdmin } from '../AdminContext'
import AreaPersonale from './AreaPersonale'

const ORDINE_GIORNI: Record<string, number> = {
  'Lunedì': 0, 'Martedì': 1, 'Mercoledì': 2, 'Giovedì': 3,
  'Venerdì': 4, 'Sabato': 5, 'Domenica': 6
}
function ordinaGiorni(orari: OrarioApertura[]): OrarioApertura[] {
  return [...orari].sort((a, b) => (ORDINE_GIORNI[a.giorno] ?? 99) - (ORDINE_GIORNI[b.giorno] ?? 99))
}

//* ----------------------------------------------------------------------------------------------------
//* Componente Footer
function Footer() {
  // State per info chiesa, orari di apertura e gestione area personale admin
  const { isAdmin, onApriAdmin, logoDiocesi } = useAdmin()
  const [info, setInfo] = useState<InfoChiesa | null>(null)
  const [orari, setOrari] = useState<OrarioApertura[]>([])
  const [mostraAreaPersonale, setMostraAreaPersonale] = useState(false)

  // UseEffect per fetchare le info della chiesa e gli orari di apertura all'avvio del componente
  useEffect(() => {
    fetchInfoChiesa().then(setInfo)
    fetchOrariApertura().then(o => setOrari(ordinaGiorni(o)))
  }, [])

  // UseEffect per aggiornare il titolo della pagina in base al nome della chiesa
  useEffect(() => {
    document.title = info?.nome ?? 'Parrocchia'
  }, [info])

  //* ----------------------------------------------------------------------------------------------------
  //* Render
  return (
    <footer className="footer">
      <div className="footer-contenuto">

        {/* Colonna info chiesa + logo diocesi */}
        <div className="footer-colonna footer-colonna-sinistra">
          <h3 className="footer-titolo">{info?.nome ?? ''}</h3>
          <p className="footer-riga">📍 {info?.indirizzo
            ? <a
                href={info.latitudine && info.longitudine
                  ? `https://www.google.com/maps?q=${info.latitudine},${info.longitudine}`
                  : `https://www.google.com/maps?q=${encodeURIComponent(info.indirizzo)}`}
                target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}
              >{info.indirizzo}</a>
            : null}
          </p>
          <p className="footer-riga">📞 {info?.telefono}</p>
          <p className="footer-riga">🗓 Inaugurata nel {info?.anno_inaugurazione}</p>
          <p className="footer-riga">📐 Stile architettonico {info?.stile?.toLowerCase()}</p>
          <p className="footer-riga">🏛 Provincia di {info?.provincia}</p>
          {logoDiocesi && (
            <div className="footer-diocesi-area">
              <img
                src={logoDiocesi.percorso}
                alt={logoDiocesi.nome || 'Logo diocesi'}
                className="footer-diocesi-logo"
                style={logoDiocesi.dimensione ? { width: logoDiocesi.dimensione + 'px', maxWidth: 'none' } : undefined}
              />
              {logoDiocesi.nome && (
                <span className="footer-diocesi-nome" style={logoDiocesi.dimensione_nome ? { fontSize: logoDiocesi.dimensione_nome + 'px' } : undefined}>
                  {logoDiocesi.nome}
                </span>
              )}
            </div>
          )}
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

      {/* Copyright + credits */}
      <p className="footer-copyright">© {new Date().getFullYear()} {info?.nome ?? ''}</p>
      <p className="footer-credits-bottom">Developed by Alessandro Novaria</p>

      {/* Bottone accesso admin o area personale */}
      {isAdmin ? (
        <button className="footer-admin-link" onClick={() => setMostraAreaPersonale(true)}>Area personale</button>
      ) : (
        <button className="footer-admin-link" onClick={onApriAdmin}>Accesso amministratori</button>
      )}

      {/* Componente area personale admin */}
      {mostraAreaPersonale && (
        <AreaPersonale
          info={info}
          orari={orari}
          setInfo={setInfo}
          setOrari={setOrari}
          onChiudi={() => setMostraAreaPersonale(false)}
        />
      )}
    </footer>
  )
}

export default Footer
