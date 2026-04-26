import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../style/Opere.css'
import type { Opera } from '../api'
import { getInfo, eliminaOpera } from '../api'

// Props
interface Props {
  opera: Opera
  isAdmin?: boolean
  onEliminaOpera?: () => void
}

//* ----------------------------------------------------------------------------------------------------
//* Componente CardOpera
function CardOpera({ opera, isAdmin = false, onEliminaOpera }: Props) {
  // State e navigate
  const [confermaElimina, setConfermaElimina] = useState(false)
  const navigate = useNavigate()

  //* ----------------------------------------------------------------------------------------------------
  //* Render
  return (
    <>
      {/* Card dell'opera (con drag handle e botton elimina se è in modalità admin) */}
      <div className="cappella-card-wrapper">
        <button className="cappella-card" onClick={() => navigate(`/opera/${opera.qr_slug}`)}>
          <img className="cappella-card-img" src={opera.immagine} alt={opera.titolo} />
          <div className="cappella-card-corpo">
            <p className="cappella-card-periodo">{getInfo(opera, 'Periodo')}</p>
            <h3 className="cappella-card-titolo">{opera.titolo}</h3>
            <p className="cappella-card-autore">{getInfo(opera, 'Autore')}</p>
            <p className="cappella-card-estratto">{opera.descrizione.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120)}…</p>
            <span className="cappella-card-link">Scopri di più →</span>
          </div>
        </button>

        {isAdmin && (
          <span className="card-drag-handle" title="Trascina per riordinare">⠿</span>
        )}

        {isAdmin && (
          <button className="card-elimina-btn" onClick={() => setConfermaElimina(true)} title="Elimina opera">✕</button>
        )}
      </div>

      {/* Modal di conferma eliminazione con chiamata api */}
      {confermaElimina && (
        <div className="conferma-overlay" onClick={() => setConfermaElimina(false)}>
          <div className="conferma-box" onClick={e => e.stopPropagation()}>
            <p className="conferma-messaggio">Sicuro di voler eliminare l'opera?</p>
            <div className="conferma-bottoni">
              <button className="conferma-btn-no" onClick={() => setConfermaElimina(false)}>No</button>

              <button className="conferma-btn-si" onClick={async () => {
                await eliminaOpera(opera.id)
                onEliminaOpera?.()
                setConfermaElimina(false)
              }}>Sì</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default CardOpera
