import { useState } from 'react'
import '../style/Opere.css'

interface Opera {
    pallino: number
    titolo: string
    autore: string
    periodo: string
    anno: string
    dimensioni: string
    ubicazione: string
    descrizione: string
    immagine: string
    domande: { testo: string; risposta: string }[]
}

interface Props {
    opera: Opera
    index: number
    onApriOpera: (index: number) => void
    isAdmin?: boolean
    onEliminaOpera?: (index: number) => void
}

function CardOpera({ opera, index, onApriOpera, isAdmin = false, onEliminaOpera }: Props) {
    const [confermaElimina, setConfermaElimina] = useState(false)

    return (
        <>
            <div className="cappella-card-wrapper">
                <button className="cappella-card" onClick={() => onApriOpera(index)}>
                    <img className="cappella-card-img" src={opera.immagine} alt={opera.titolo} />
                    <div className="cappella-card-corpo">
                        <p className="cappella-card-periodo">{opera.periodo}</p>
                        <h3 className="cappella-card-titolo">{opera.titolo}</h3>
                        <p className="cappella-card-autore">{opera.autore}</p>
                        <p className="cappella-card-estratto">{opera.descrizione.slice(0, 120).trim()}…</p>
                        <span className="cappella-card-link">Scopri di più →</span>
                    </div>
                </button>
                {isAdmin && (
                    <button className="card-elimina-btn" onClick={() => setConfermaElimina(true)} title="Elimina opera">✕</button>
                )}
            </div>

            {/* Overlay di conferma eliminazione */}
            {confermaElimina && (
                <div className="conferma-overlay" onClick={() => setConfermaElimina(false)}>
                    <div className="conferma-box" onClick={e => e.stopPropagation()}>
                        <p className="conferma-messaggio">Sicuro di voler eliminare l'opera?</p>
                        <div className="conferma-bottoni">
                            <button className="conferma-btn-no" onClick={() => setConfermaElimina(false)}>No</button>
                            <button className="conferma-btn-si" onClick={() => { onEliminaOpera?.(index); setConfermaElimina(false) }}>Sì</button>
                        </div>
                    </div>
                </div>
            )}

        </>
    )
}

export default CardOpera
