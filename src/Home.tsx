import { useState } from 'react'
import './Home.css'

interface Props {
  onVaiChiesa: () => void
  onHome: () => void
  onVaiAttivita: () => void
  onApriAdmin: () => void
}

function Home({ onVaiChiesa, onVaiAttivita, onApriAdmin }: Props) {
  const [menuAperto, setMenuAperto] = useState(false)

  return (
    <>
      {/* -------------------- NAVBAR -------------------- */}
      <nav className="navbar">
        {/* Logo e titolo */}
        <div className="navbar-logo">
          <button className="navbar-home-btn">
            <img src="/img/logo1.png" alt="Logo" className="navbar-logo-img" />
            <span className="navbar-titolo">
              Santuario della<br />Madonna Miracolosa
            </span>
          </button>
        </div>

        {/* Voci navbar */}
        <div className="navbar-voci">
          <button className="navbar-voce-btn attiva">Home</button>
          <button className="navbar-voce-btn" onClick={onVaiChiesa}>Chiesa</button>
          <button className="navbar-voce-btn" onClick={onVaiAttivita}>Attività</button>
        </div>

        {/* Hamburger menu per mobile */}
        <button className="navbar-hamburger" onClick={() => setMenuAperto(true)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
      </nav>

      {/* Menu laterale dell'hamburer per mobile */}
      {menuAperto && <div className="menu-overlay" onClick={() => setMenuAperto(false)} />}
      <div className={`menu-laterale${menuAperto ? ' aperto' : ''}`}>
        <button className="menu-chiudi" onClick={() => setMenuAperto(false)}>✕</button>
        <button className="menu-voce attiva">Home</button>
        <button className="menu-voce" onClick={() => { onVaiChiesa(); setMenuAperto(false) }}>Cappelle</button>
        <button className="menu-voce" onClick={() => { onVaiAttivita(); setMenuAperto(false) }}>Attività</button>
      </div>

      {/* -------------------- HERO -------------------- */}
      <div className="home-hero">
        <img src="/img/internoTaggia.jpg" alt="Interno della chiesa" className="home-hero-img" />
        <div className="home-hero-overlay">
          <h1 className="home-hero-titolo">Chiesa Parrocchiale dei Santi Giacomo e Filippo</h1>
          <p className="home-hero-luogo">Taggia, Liguria</p>
          <button className="home-hero-btn" onClick={onVaiChiesa}>Esplora la storia e le cappelle</button>
        </div>
      </div>

      {/* -------------------- DESCRIZIONE -------------------- */}
      {/*<div className="home-contenuto">
        <p className="home-testo">
          La Chiesa parrocchiale dei Santi Giacomo e Filippo si presenta, oggi, come il risultato del
          profondo aggiornamento operato su di una più antica fabbrica medievale, avvenuto sullo
          scorcio del XVII secolo.
        </p>
        <p className="home-testo">
          Già costruito ai margini dell'abitato tardo-medievale sullo stesso sito ove sorge tuttora, il
          vecchio edificio aveva la medesima intitolazione ai Santi Apostoli, intitolazione arcaica,
          frutto forse di una scelta effettuata al tempo della prima cristianizzazione del Ponente
          Ligure. La costruzione, di ragguardevoli dimensioni e munita di una semplificata facciata,
          era scandita in tre navate. La volumetria imponente giustificherebbe altresì la presenza di
          un collegio di canonici, attestato a Taggia dai documenti d'archivio, collegio all'origine
          anche della fondazione dell'Ospedale di carità nel 1212. Alcuni elementi di questa fase
          costruttiva più antica sono tuttora conservati in chiesa, mentre pochissimi altri furono poi
          ricollocati nel tessuto urbano, seppure in maniera decontestualizzata.
        </p>
        <p className="home-testo">
          L'edificio, nella sua fase quattrocentesca, per le sue caratteristiche di sobrietà e rigorosa
          lavorazione della pietra, poteva essere riferito a maestranze lombarde, già ben attestate
          nel Ponente della Liguria in quegli anni. La copertura del tetto in legno e lamina di pietra,
          la tipica separazione degli ingressi e degli spazi dedicati a uomini e donne, nonché la
          presenza di numerose cappelle dall'intitolazione quasi identica a quella attuale, ne
          risultano le caratteristiche salienti evidenziate dai documenti d'archivio.
        </p>
        <p className="home-testo">
          A seguito delle nuove disposizioni cultuali scaturite dal Concilio di Trento (1542–1563)
          applicate ovunque con rigore, anche nella chiesa parrocchiale di Taggia si attuarono diversi
          lavori di sistemazione, così divenuti necessari.
        </p>
        <p className="home-testo">
          La radicale ricostruzione in forme barocche si allineò ai fermenti di rinnovamento che
          attraversarono tutta la Liguria nel Seicento, espressa e giustificata da un contemporaneo
          fiorire di nuovi cantieri un po' in tutti i paesi.
        </p>
        <p className="home-testo">
          Principale sostenitore e finanziatore della nuova fabbrica, inaugurata il 23 maggio 1675,
          fu il Cardinale Gastaldi, membro della curia Pontificia come Cardinale di Santa Prudenziana
          e Santa Anastasia. Secondo quanto ipotizzato dal professor Fulvio Cervini, il nobile e
          religioso mecenate tabiese avrebbe individuato nell'architetto romano Giuseppe Arcucci la
          figura professionale adatta alla progettazione della nuova parrocchiale, che sarà
          comunque messa in opera dal capomastro Girolamo Arlotti di Riva.
        </p>
        <p className="home-testo">
          Dal nuovo cantiere emerse un edificio dalla volumetria paragonabile all'antico, forse
          maggiorato in larghezza verso il lato sinistro della piazza.
        </p>
        <p className="home-testo">
          La facciata, di gusto rigoroso, che tuttora si staglia imponente a chiudere ad est l'intima
          piazza antistante la parrocchiale, è composta di due ordini di lesene e provvista in alto di
          un timpano regolare; ospita, inoltre, la lapide in ricordo del munifico Cardinale Gastaldi. Tre
          portali in marmo bianco venato danno accesso alla chiesa.
        </p>
        <p className="home-testo">
          L'interno si rivela un'ampia aula unica rettangolare con accentuato presbiterio; lungo
          ciascun lato si aprono sette cappelle con frontespizio arcuato o architravato, separate da
          lesene binate e introdotte da balaustra. Nelle lunette della volta a botte ampie finestre
          garantiscono l'approvvigionamento di luce.
        </p>
        <p className="home-testo">
          I documenti d'archivio riferiscono che nei secoli il patrimonio di terre, rendite, paramenti
          e oggetti relativi al culto, i donativi amministrati dal collegio dei canonici, si fecero davvero
          ingenti. Le famiglie tabiesi più facoltose facevano a gara per testimoniare la propria fede
          anche attraverso lasciti importanti.
        </p>
        <p className="home-testo">
          Col tempo, la chiesa già di notevoli dimensioni, risulterà addirittura incapace di
          contenere la popolazione dei fedeli. Esattamente sotto l'edificio si ricavò lo spazio dedicato
          al cimitero (sepolture per i sacerdoti e i chierici, il popolo minuto, famiglie nobili etc).
        </p>
      </div>*/}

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
      <footer className="footer">
        <div className="footer-contenuto">

          <div className="footer-colonna">
            <h3 className="footer-titolo">Chiesa Parrocchiale<br />dei Santi Giacomo e Filippo</h3>
            <p className="footer-riga">📍 Via Cardinal Gastaldi, 18018 Taggia IM</p>
            <p className="footer-riga">📞 0184 475176</p>
            <p className="footer-riga">🗓 Inaugurata nel 1675</p>
            <p className="footer-riga">📐 Stile architettonico romanico</p>
            <p className="footer-riga">🏛 Provincia di Imperia</p>
          </div>

          <div className="footer-colonna">
            <h3 className="footer-titolo">Orari di apertura</h3>
            <table className="footer-orari-tabella">
              <tbody>
                {[
                  ['Lunedì',    '06:30 – 18:30'],
                  ['Martedì',   '06:30 – 18:30'],
                  ['Mercoledì', '06:30 – 18:30'],
                  ['Giovedì',   '06:30 – 18:30'],
                  ['Venerdì',   '06:30 – 18:30'],
                  ['Sabato',    '06:30 – 18:30'],
                  ['Domenica',  '08:30 – 18:30'],
                ].map(([giorno, ore]) => (
                  <tr key={giorno}>
                    <td className="footer-giorno">{giorno}</td>
                    <td className="footer-ore">{ore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
        <p className="footer-copyright">© {new Date().getFullYear()} Santuario della Madonna Miracolosa – Taggia</p>
        <button className="footer-admin-link" onClick={onApriAdmin}>Accesso amministratori</button>
      </footer>
    </>
  )
}

export default Home
