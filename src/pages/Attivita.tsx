import '../style/Home.css'
import '../style/Attivita.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CardAttivita from '../components/CardAttivita'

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
        {attivita.map((att, i) => (
          <CardAttivita
            key={i}
            attivita={att}
            index={i}
            isAdmin={isAdmin}
            onEliminaAttivita={onEliminaAttivita}
          />
        ))}
        {isAdmin && (
          <button className="attivita-card attivita-card-aggiungi" onClick={onAggiungiAttivita}>
            <span className="card-aggiungi-plus">+</span>
          </button>
        )}
      </div>

      {/* -------------------- FOOTER -------------------- */}
      <Footer onApriAdmin={onApriAdmin} />
    </>
  )
}

export default Attivita
