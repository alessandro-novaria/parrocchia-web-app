import { useState } from 'react'
import '../style/Opere.css'
import type { Attivita } from '../api'

interface Props {
    attivita: Attivita
    index: number
    isAdmin?: boolean
    onEliminaAttivita?: (index: number) => void
}

function CardAttivita({ attivita, index, isAdmin = false, onEliminaAttivita }: Props) {
    const [confermaElimina, setConfermaElimina] = useState(false)

    return (
        <>
            <div key={index} className="attivita-card">
                {isAdmin && (
                    <button className="card-elimina-btn" onClick={() => setConfermaElimina(true)} title="Elimina attività">✕</button>
                )}
                <div className="attivita-card-corpo">
                    <h2 className="attivita-card-titolo">{attivita.titolo}</h2>
                    <div className="attivita-card-meta">
                        <span>🗓 {attivita.quando}</span>
                        <span>👤 {attivita.target}</span>
                    </div>
                    <p className="attivita-card-descrizione">{attivita.descrizione}</p>
                </div>
            </div>

            {/* Overlay di conferma eliminazione */}
            {confermaElimina && (
                <div className="conferma-overlay" onClick={() => setConfermaElimina(false)}>
                    <div className="conferma-box" onClick={e => e.stopPropagation()}>
                        <p className="conferma-messaggio">Sicuro di voler eliminare l'attività?</p>
                        <div className="conferma-bottoni">
                            <button className="conferma-btn-no" onClick={() => setConfermaElimina(false)}>No</button>
                            <button className="conferma-btn-si" onClick={() => { onEliminaAttivita?.(index); setConfermaElimina(false) }}>Sì</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default CardAttivita