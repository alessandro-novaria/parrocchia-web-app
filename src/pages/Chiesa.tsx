import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import '../style/Home.css'
import '../style/Chiesa.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CardOpera from '../components/CardOpera'
import { fetchOpere, fetchPaginaChiesa } from '../api'
import type { Opera, PaginaChiesa } from '../api'
import { useAdmin } from '../AdminContext'

function Chiesa() {
  const { isAdmin } = useAdmin()
  const navigate = useNavigate()

  // Stato per le opere e i dati della pagina
  const [opere, setOpere] = useState<Opera[]>([])
  const [pagina, setPagina] = useState<PaginaChiesa | null>(null)

  // Carico nella pagina i dati per il titolo, sottotitolo, descrizione e card opere tramite fetch
  useEffect(() => {
    fetchOpere().then(setOpere)
    fetchPaginaChiesa().then(setPagina)
  }, [])

  return (
    <>
      {/* -------------------- NAVBAR -------------------- */}
      <Navbar />

      {/* -------------------- INTESTAZIONE PAGINA -------------------- */}
      <div className="chiesa-header">
        <h1 className="chiesa-header-titolo">{pagina?.titolo}</h1>
        <p className="chiesa-header-sottotitolo">{pagina?.sottotitolo}</p>
      </div>

      {/* -------------------- DESCRIZIONE -------------------- */}
      <div className="home-contenuto">
        {pagina?.descrizione.split('\n\n').map((paragrafo, i) => (
          <p key={i} className="home-testo">{paragrafo}</p>
        ))}
      </div>

      {/* -------------------- CARD OPERE -------------------- */}
      <div className="chiesa-griglia-sezione">
        <h2 className="chiesa-griglia-titolo">Esplora le opere</h2>
        <div className="chiesa-griglia">
          {opere.map(opera => (
            <CardOpera
              key={opera.id}
              opera={opera}
              isAdmin={isAdmin}
              onEliminaOpera={() => setOpere(prev => prev.filter(o => o.id !== opera.id))}
            />
          ))}
          {isAdmin && (
            <button className="cappella-card cappella-card-aggiungi" onClick={() => navigate('/opera/nuova')}>
              <span className="card-aggiungi-plus">+</span>
            </button>
          )}
        </div>
      </div>

      {/* -------------------- FOOTER -------------------- */}
      <Footer />
    </>
  )
}

export default Chiesa
