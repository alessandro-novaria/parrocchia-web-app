import { useState, useEffect } from 'react'
import '../style/Home.css'
import '../style/Attivita.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CardAttivita from '../components/CardAttivita'
import { fetchAttivita, fetchPaginaAttivita } from '../api'
import type { Attivita as AttivitaType, PaginaAttivita } from '../api'
import { useAdmin } from '../AdminContext'

function Attivita() {
  const { isAdmin } = useAdmin()
  const [attivita, setAttivita] = useState<AttivitaType[]>([])
  const [pagina, setPagina] = useState<PaginaAttivita | null>(null)

  useEffect(() => {
    fetchAttivita().then(setAttivita)
    fetchPaginaAttivita().then(setPagina)
  }, [])

  return (
    <>
      {/* -------------------- NAVBAR -------------------- */}
      <Navbar />

      {/* -------------------- INTESTAZIONE -------------------- */}
      <div className="chiesa-header">
        <h1 className="chiesa-header-titolo">{pagina?.titolo}</h1>
        <p className="chiesa-header-sottotitolo">{pagina?.sottotitolo}</p>
      </div>

      {/* -------------------- CARDS -------------------- */}
      <div className="attivita-lista">
        {attivita.map((att, i) => (
          <CardAttivita
            key={att.id}
            attivita={att}
            index={i}
            isAdmin={isAdmin}
            onEliminaAttivita={() => setAttivita(prev => prev.filter(a => a.id !== att.id))}
          />
        ))}
        {isAdmin && (
          <button className="attivita-card attivita-card-aggiungi">
            <span className="card-aggiungi-plus">+</span>
          </button>
        )}
      </div>

      {/* -------------------- FOOTER -------------------- */}
      <Footer />
    </>
  )
}

export default Attivita
