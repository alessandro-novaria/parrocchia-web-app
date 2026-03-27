import { useState } from 'react'
import '../style/Home.css'
import '../style/Attivita.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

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
  const [confermaElimina, setConfermaElimina] = useState<number | null>(null)

  return (
    <>
      {/* -------------------- NAVBAR -------------------- */}
      <Navbar onHome={onHome} onVaiChiesa={onVaiChiesa} onVaiAttivita={onVaiAttivita} paginaAttiva="attivita" />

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
      <Footer onApriAdmin={onApriAdmin} />
    </>
  )
}

export default Attivita
