import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import '../style/Home.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { fetchHero, fetchOrari } from '../api'
import type { Hero, CardOrario } from '../api'

function Home() {
  // Per navigare alla pagina Chiesa quando si clicca il bottone nell'hero
  const navigate = useNavigate()

  // Stato per i dati dell'hero e degli orari
  const [hero, setHero] = useState<Hero | null>(null)
  const [orari, setOrari] = useState<CardOrario[]>([])

  // Carico i dati dell'hero e degli orari nella home
  useEffect(() => {
    fetchHero().then(setHero)
    fetchOrari().then(setOrari)
  }, [])

  return (
    <>
      {/* -------------------- NAVBAR -------------------- */}
      <Navbar />

      {/* -------------------- HERO -------------------- */}
      <div className="home-hero">
        <img src={hero?.immagine ?? '/img/internoTaggia.jpg'} alt="Interno della chiesa" className="home-hero-img" />
        <div className="home-hero-overlay">
          <h1 className="home-hero-titolo">{hero?.titolo}</h1>
          <p className="home-hero-luogo">{hero?.sottotitolo}</p>
          <button className="home-hero-btn" onClick={() => navigate('/chiesa')}>
            {hero?.testo_bottone}
          </button>
        </div>
      </div>

      {/* -------------------- ORARI + MAPPA -------------------- */}
      <div className="home-info-sezione">

        {/* Colonna sinistra: orari */}
        <div className="home-orari">
          <h2 className="home-sezione-titolo">Orari</h2>
          {orari.map(card => (
            <div key={card.id}>
              <h3 className="home-orari-categoria">{card.titolo}</h3>
              <table className="home-orari-tabella">
                <tbody>
                  {card.righe.map(riga => (
                    <tr key={riga.id}>
                      <td className="home-orari-giorno">{riga.nome}</td>
                      <td className="home-orari-ore">{riga.fascia_oraria}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>

        {/* Colonna destra: mappa */}
        <div className="home-mappa">
          <h2 className="home-sezione-titolo">Dove siamo</h2>
          <iframe
            className="home-mappa-iframe"
            src="https://www.openstreetmap.org/export/embed.html?bbox=7.845,43.843,7.862,43.851&layer=mapnik&marker=43.847,7.853"
            title="Posizione della chiesa"
            allowFullScreen
          />
          <a
            className="home-mappa-link"
            href="https://www.openstreetmap.org/?mlat=43.847&mlon=7.853#map=16/43.847/7.853"
            target="_blank"
            rel="noreferrer"
          >
            Apri in OpenStreetMap ↗
          </a>
        </div>

      </div>

      {/* -------------------- FOOTER -------------------- */}
      <Footer />
    </>
  )
}

export default Home
