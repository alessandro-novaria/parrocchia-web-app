import { useState } from 'react'
import '../style/Opere.css'
import type { Attivita } from '../api'
import { eliminaAttivita } from '../api'

// Props
interface Props {
    attivita: Attivita
    index: number
    isAdmin?: boolean
    onEliminaAttivita?: () => void
    onModificaAttivita?: () => void
}

//* ----------------------------------------------------------------------------------------------------
//* Componente CardAttivita 
function CardAttivita({ attivita, index, isAdmin = false, onEliminaAttivita, onModificaAttivita }: Props) {
    // State
    const [confermaElimina, setConfermaElimina] = useState(false)

    //* ----------------------------------------------------------------------------------------------------
    //* Render
    return (
        <>
            {/* Card attività con chiamate api per put */}
            <div key={index} className="attivita-card">
                {isAdmin && onModificaAttivita && (
                    <button className="card-modifica-btn" onClick={onModificaAttivita} title="Modifica attività">
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                    </button>
                )}

                {isAdmin && (
                    <button className="card-elimina-btn" onClick={() => setConfermaElimina(true)} title="Elimina attività">✕</button>
                )}

                <div className="attivita-card-corpo">
                    <h2 className="attivita-card-titolo">{attivita.titolo}</h2>
                    <div className="attivita-card-meta">
                        <span>🗓 {attivita.quando}</span>
                        <span>👤 {attivita.target}</span>
                    </div>
                    <div className="attivita-card-descrizione" dangerouslySetInnerHTML={{ __html: attivita.descrizione }} />
                </div>
            </div>

            {/* Modal di conferma eliminazione con chiamata api */}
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
