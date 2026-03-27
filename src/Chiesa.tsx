import { useState } from 'react'
import './Home.css'
import './Chiesa.css'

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
  opere: Opera[]
  onApriOpera: (index: number) => void
  onHome: () => void
  onVaiChiesa: () => void
  onVaiAttivita: () => void
  onApriAdmin: () => void
  isAdmin: boolean
  onEliminaOpera: (index: number) => void
  onAggiungiOpera: () => void
}

function Chiesa({ opere, onApriOpera, onHome, onVaiChiesa, onVaiAttivita, onApriAdmin, isAdmin, onEliminaOpera, onAggiungiOpera }: Props) {
  const [menuAperto, setMenuAperto] = useState(false)
  const [confermaElimina, setConfermaElimina] = useState<number | null>(null)

  return (
    <>
      {/* -------------------- NAVBAR -------------------- */}
      <nav className="navbar">
        {/* Logo e titolo */}
        <div className="navbar-logo">
          <button className="navbar-home-btn" onClick={onHome}>
            <img src="/img/logo1.png" alt="Logo" className="navbar-logo-img" />
            <span className="navbar-titolo">
              Santuario della<br />Madonna Miracolosa
            </span>
          </button>
        </div>

        {/* Voci navbar */}
        <div className="navbar-voci">
          <button className="navbar-voce-btn" onClick={onHome}>Home</button>
          <button className="navbar-voce-btn attiva" onClick={onVaiChiesa}>Chiesa</button>
          <button className="navbar-voce-btn" onClick={onVaiAttivita}>Attività</button>
        </div>

        {/* Hamburger menu per mobile */}
        <button className="navbar-hamburger" onClick={() => setMenuAperto(true)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
      </nav>

      {/* Menu laterale dell'hamburger per mobile */}
      {menuAperto && <div className="menu-overlay" onClick={() => setMenuAperto(false)} />}
      <div className={`menu-laterale${menuAperto ? ' aperto' : ''}`}>
        <button className="menu-chiudi" onClick={() => setMenuAperto(false)}>✕</button>
        <button className="menu-voce" onClick={() => { onHome(); setMenuAperto(false) }}>Home</button>
        <button className="menu-voce attiva">Cappelle</button>
        <button className="menu-voce" onClick={() => { onVaiAttivita(); setMenuAperto(false) }}>Attività</button>
      </div>

      {/* -------------------- INTESTAZIONE PAGINA -------------------- */}
      <div className="chiesa-header">
        <h1 className="chiesa-header-titolo">Le Chiesa e le cappelle</h1>
        <p className="chiesa-header-sottotitolo">Chiesa Parrocchiale dei Santi Giacomo e Filippo · Taggia</p>
      </div>

      {/* -------------------- DESCRIZIONE -------------------- */}
      <div className="home-contenuto">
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
      </div>

      {/* -------------------- CARD CAPPELLE -------------------- */}
      <div className="chiesa-griglia-sezione">
        <h2 className="chiesa-griglia-titolo">Esplora le cappelle</h2>
        <div className="chiesa-griglia">
          {opere.map((opera, i) => (
            <div key={i} className="cappella-card-wrapper">
              <button
                className="cappella-card"
                onClick={() => onApriOpera(i)}
              >
                <img
                  className="cappella-card-img"
                  src={opera.immagine}
                  alt={opera.titolo}
                />
                <div className="cappella-card-corpo">
                  <p className="cappella-card-periodo">{opera.periodo}</p>
                  <h3 className="cappella-card-titolo">{opera.titolo}</h3>
                  <p className="cappella-card-autore">{opera.autore}</p>
                  <p className="cappella-card-estratto">
                    {opera.descrizione.slice(0, 120).trim()}…
                  </p>
                  <span className="cappella-card-link">Scopri di più →</span>
                </div>
              </button>
              {isAdmin && (
                <button className="card-elimina-btn" onClick={() => setConfermaElimina(i)} title="Elimina cappella">✕</button>
              )}
            </div>
          ))}
          {isAdmin && (
            <button className="cappella-card cappella-card-aggiungi" onClick={onAggiungiOpera}>
              <span className="card-aggiungi-plus">+</span>
            </button>
          )}
        </div>
      </div>

      {/* -------------------- CONFERMA ELIMINA -------------------- */}
      {confermaElimina !== null && (
        <div className="conferma-overlay" onClick={() => setConfermaElimina(null)}>
          <div className="conferma-box" onClick={e => e.stopPropagation()}>
            <p className="conferma-messaggio">Sicuro di voler eliminare la cappella?</p>
            <div className="conferma-bottoni">
              <button className="conferma-btn-no" onClick={() => setConfermaElimina(null)}>No</button>
              <button className="conferma-btn-si" onClick={() => { onEliminaOpera(confermaElimina); setConfermaElimina(null) }}>Sì</button>
            </div>
          </div>
        </div>
      )}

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

export default Chiesa
