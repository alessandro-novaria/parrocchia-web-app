import { useState, useEffect } from 'react'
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

  const [opere, setOpere] = useState<Opera[]>([])
  const [pagina, setPagina] = useState<PaginaChiesa | null>(null)
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    Promise.all([fetchOpere(), fetchPaginaChiesa()])
      .then(([opereData, paginaData]) => {
        setOpere(opereData)
        setPagina(paginaData)
        setPronto(true)
      })
  }, [])

  return (
    <>
      {/* -------------------- NAVBAR (sempre visibile) -------------------- */}
      <Navbar />

      {/* -------------------- CONTENUTO (solo quando pronto) -------------------- */}
      {pronto && (
        <div>

          <div className="chiesa-header">
            <h1 className="chiesa-header-titolo">{pagina?.titolo}</h1>
            <p className="chiesa-header-sottotitolo">{pagina?.sottotitolo}</p>
          </div>

          <div className="home-contenuto">
            {pagina?.descrizione.split('\n\n').map((paragrafo, i) => (
              <p key={i} className="home-testo">{paragrafo}</p>
            ))}
          </div>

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
                <button className="cappella-card cappella-card-aggiungi">
                  <span className="card-aggiungi-plus">+</span>
                </button>
              )}
            </div>
          </div>

          <Footer />
        </div>
      )}
    </>
  )
}

export default Chiesa
