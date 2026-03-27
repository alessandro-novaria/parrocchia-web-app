import '../style/Home.css'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

interface Props {
  onVaiChiesa: () => void
  onHome: () => void
  onVaiAttivita: () => void
  onApriAdmin: () => void
}

function Home({ onHome, onVaiChiesa, onVaiAttivita, onApriAdmin }: Props) {
  return (
    <>
      {/* -------------------- NAVBAR -------------------- */}
      <Navbar onHome={onHome} onVaiChiesa={onVaiChiesa} onVaiAttivita={onVaiAttivita} paginaAttiva="home" />

      {/* -------------------- HERO -------------------- */}
      <div className="home-hero">
        <img src="/img/internoTaggia.jpg" alt="Interno della chiesa" className="home-hero-img" />
        <div className="home-hero-overlay">
          <h1 className="home-hero-titolo">Chiesa Parrocchiale dei Santi Giacomo e Filippo</h1>
          <p className="home-hero-luogo">Taggia, Liguria</p>
          <button className="home-hero-btn" onClick={onVaiChiesa}>Esplora la storia e le cappelle</button>
        </div>
      </div>

      {/* -------------------- ORARI + MAPPA -------------------- */}
      <div className="home-info-sezione">

        {/* Colonna sinistra: orari */}
        <div className="home-orari">
          <h2 className="home-sezione-titolo">Orari</h2>

          <h3 className="home-orari-categoria">Orario Sante Messe</h3>
          <table className="home-orari-tabella">
            <tbody>
              <tr>
                <td className="home-orari-giorno">Giorni feriali</td>
                <td className="home-orari-ore">08:30 &nbsp; 18:30 <span className="home-orari-nota">(sospesa in luglio e agosto)</span></td>
              </tr>
              <tr>
                <td className="home-orari-giorno">Giorni prefestivi</td>
                <td className="home-orari-ore">17:00 &nbsp; 18:30</td>
              </tr>
              <tr>
                <td className="home-orari-giorno">Giorni festivi</td>
                <td className="home-orari-ore">08:30 &nbsp; 10:30 &nbsp; 18:30</td>
              </tr>
            </tbody>
          </table>

          <h3 className="home-orari-categoria">Altre Celebrazioni</h3>
          <table className="home-orari-tabella">
            <tbody>
              <tr>
                <td className="home-orari-giorno">Preghiera delle Lodi</td>
                <td className="home-orari-ore">Lun – Sab &nbsp; 08:15</td>
              </tr>
              <tr>
                <td className="home-orari-giorno">Adorazione Eucaristica</td>
                <td className="home-orari-ore">Giovedì &nbsp; 17:30</td>
              </tr>
            </tbody>
          </table>

          <h3 className="home-orari-categoria">Confessioni</h3>
          <p className="home-orari-sacerdote">Don Jean Marie</p>
          <table className="home-orari-tabella">
            <tbody>
              <tr>
                <td className="home-orari-giorno">Giovedì</td>
                <td className="home-orari-ore">20:30 – 21:30</td>
              </tr>
              <tr>
                <td className="home-orari-giorno">Sabato</td>
                <td className="home-orari-ore">10:00 – 11:00</td>
              </tr>
            </tbody>
          </table>
          <p className="home-orari-sacerdote">Don Andrea</p>
          <table className="home-orari-tabella">
            <tbody>
              <tr>
                <td className="home-orari-giorno">Giovedì</td>
                <td className="home-orari-ore">17:30 – 18:30</td>
              </tr>
            </tbody>
          </table>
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
      <Footer onApriAdmin={onApriAdmin} />
    </>
  )
}

export default Home
