import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../style/Attivita.css'
import type { Attivita } from '../api'
import { eliminaAttivita } from '../api'

interface Props {
  attivita: Attivita
  isAdmin?: boolean
  onEliminaAttivita?: () => void
}

// Funzione per determinare lo stile di sfondo della card in base ai dati dell'attività
function getBgStyle(att: Attivita): React.CSSProperties {
  if (att.sfondo) return { background: att.sfondo }
  if (att.immagine_sfondo) return { backgroundImage: `url(${att.immagine_sfondo})`, backgroundSize: 'cover', backgroundPosition: 'center' }
  return { background: '#7a5a5a' }
}

//* ----------------------------------------------------------------------------------------------------
//* Componente CardAttivita
function CardAttivita({ attivita, isAdmin = false, onEliminaAttivita }: Props) {
  // State per conferma eliminazione e navigate 
  const [confermaElimina, setConfermaElimina] = useState(false)
  const navigate = useNavigate()

  //* ----------------------------------------------------------------------------------------------------
  //* Render
  return (
    <>
      <div className="attivita-card-wrapper">
        {/* Card attività con bottone elimina se l'utente è admin */}
        <button
          className="attivita-card"
          style={getBgStyle(attivita)}
          onClick={() => attivita.slug && navigate(`/attivita/${attivita.slug}`)}
          disabled={!attivita.slug}
        >
          <span className="attivita-card-titolo">
            {isAdmin && <span className="attivita-drag-handle" title="Trascina per riordinare">⠿</span>}
            {attivita.titolo}
          </span>
        </button>

        {isAdmin && (
          <button className="card-elimina-btn" onClick={() => setConfermaElimina(true)} title="Elimina attività">✕</button>
        )}
      </div>

      {/* Overlay di conferma eliminazione */}
      {confermaElimina && (
        <div className="conferma-overlay" onClick={() => setConfermaElimina(false)}>
          <div className="conferma-box" onClick={e => e.stopPropagation()}>
            <p className="conferma-messaggio">Sicuro di voler eliminare l'attività?</p>
            <div className="conferma-bottoni">
              <button className="conferma-btn-no" onClick={() => setConfermaElimina(false)}>No</button>
              <button className="conferma-btn-si" onClick={async () => {
                await eliminaAttivita(attivita.id)
                onEliminaAttivita?.()
                setConfermaElimina(false)
              }}>Sì</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default CardAttivita
