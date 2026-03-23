import { useState } from 'react'
import './Home.css'
import './Attivita.css'

interface Props {
  onHome: () => void
  onVaiChiesa: () => void
  onVaiAttivita: () => void
  onApriAdmin: () => void
}

const attivita = [
  {
    titolo: 'Grest',
    icona: '☀️',
    quando: 'Giugno – Agosto · Lunedì / Venerdì  09:00 – 16:00',
    chi: 'Bambini e ragazzi dai 6 ai 14 anni',
    descrizione: `Il Grest (GRuppo ESTivo) è il centro estivo parrocchiale che ogni anno anima i mesi di giugno, luglio e agosto. Animatori volontari — in gran parte giovani della parrocchia — organizzano giornate di giochi, laboratori creativi, gite e attività sportive all'aperto. Il Grest è un punto di riferimento per le famiglie del territorio e un'occasione preziosa per i ragazzi di crescere insieme in un ambiente sereno e accogliente.`,
  },
  {
    titolo: 'Catechismo',
    icona: '✝️',
    quando: 'Ottobre – Maggio · Mercoledì e Sabato',
    chi: 'Bambini e ragazzi in preparazione ai sacramenti',
    descrizione: `Il percorso di catechesi accompagna i ragazzi dalla Prima Comunione alla Cresima attraverso incontri settimanali guidati dai catechisti parrocchiali. I gruppi sono suddivisi per età e anno sacramentale. Gli incontri alternano momenti di riflessione, preghiera, gioco e confronto, con l'obiettivo di aiutare i ragazzi a conoscere la propria fede e a viverla nella quotidianità.`,
  },
  {
    titolo: 'Coro Parrocchiale',
    icona: '🎵',
    quando: 'Tutto l\'anno · Prove il venerdì ore 20:30',
    chi: 'Aperto a tutti, nessun requisito musicale richiesto',
    descrizione: `Il coro parrocchiale anima le celebrazioni liturgiche della domenica e delle feste solenni. Il gruppo è aperto a chiunque voglia mettere la propria voce al servizio della comunità, senza necessità di competenze musicali formali. Le prove settimanali sono anche un momento di incontro e amicizia tra i coristi. Il repertorio spazia dal canto gregoriano ai canti liturgici contemporanei.`,
  },
  {
    titolo: 'Caritas Parrocchiale',
    icona: '🤝',
    quando: 'Tutto l\'anno · Martedì e Giovedì 10:00 – 12:00',
    chi: 'Volontari disponibili ad aiutare il prossimo',
    descrizione: `La Caritas parrocchiale coordina i servizi di solidarietà a favore delle famiglie in difficoltà del territorio tabiese. Le attività includono la distribuzione di beni alimentari e di prima necessità, il supporto alle persone anziane e sole, e l'accompagnamento nelle pratiche burocratiche. Chiunque voglia offrire il proprio tempo come volontario è il benvenuto: non è richiesta alcuna esperienza pregressa.`,
  },
  {
    titolo: 'Gruppo Giovani',
    icona: '👥',
    quando: 'Tutto l\'anno · Venerdì ore 21:00',
    chi: 'Giovani dai 18 ai 30 anni',
    descrizione: `Il Gruppo Giovani è uno spazio di incontro, confronto e crescita per i ragazzi e le ragazze della parrocchia e del territorio. Gli incontri settimanali propongono riflessioni su temi di attualità, spiritualità, servizio e cultura, con ospiti, film, libri e discussioni. Il gruppo organizza anche weekend di ritiro, uscite e iniziative di volontariato. È un luogo dove stare insieme e interrogarsi su ciò che conta davvero.`,
  },
  {
    titolo: 'Pellegrinaggi',
    icona: '🚶',
    quando: 'Primavera e autunno · date da definire ogni anno',
    chi: 'Tutta la comunità parrocchiale',
    descrizione: `La parrocchia organizza ogni anno uno o più pellegrinaggi verso mete devozionali del territorio ligure e piemontese, tra cui santuari mariani e luoghi della tradizione cristiana locale. I pellegrinaggi sono occasioni di preghiera comunitaria, di cammino spirituale e di fraternità. Sono aperti a tutti i fedeli, famiglie comprese, e vengono organizzati con mezzi di trasporto dedicati per chi non può camminare a lungo.`,
  },
]

function Attivita({ onHome, onVaiChiesa, onVaiAttivita, onApriAdmin }: Props) {
  const [menuAperto, setMenuAperto] = useState(false)

  return (
    <>
      {/* -------------------- NAVBAR -------------------- */}
      <nav className="navbar">
        <div className="navbar-logo">
          <button className="navbar-home-btn" onClick={onHome}>
            <img src="/img/logo1.png" alt="Logo" className="navbar-logo-img" />
            <span className="navbar-titolo">
              Santuario della<br />Madonna Miracolosa
            </span>
          </button>
        </div>
        <div className="navbar-voci">
          <button className="navbar-voce-btn" onClick={onHome}>Home</button>
          <button className="navbar-voce-btn" onClick={onVaiChiesa}>Chiesa</button>
          <button className="navbar-voce-btn attiva" onClick={onVaiAttivita}>Attività</button>
        </div>
        <button className="navbar-hamburger" onClick={() => setMenuAperto(true)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
      </nav>

      {/* Menu laterale mobile */}
      {menuAperto && <div className="menu-overlay" onClick={() => setMenuAperto(false)} />}
      <div className={`menu-laterale${menuAperto ? ' aperto' : ''}`}>
        <button className="menu-chiudi" onClick={() => setMenuAperto(false)}>✕</button>
        <button className="menu-voce" onClick={() => { onHome(); setMenuAperto(false) }}>Home</button>
        <button className="menu-voce" onClick={() => { onVaiChiesa(); setMenuAperto(false) }}>Cappelle</button>
        <button className="menu-voce attiva" onClick={() => { onVaiAttivita(); setMenuAperto(false) }}>Attività</button>
      </div>

      {/* -------------------- INTESTAZIONE -------------------- */}
      <div className="chiesa-header">
        <h1 className="chiesa-header-titolo">Attività parrocchiali</h1>
        <p className="chiesa-header-sottotitolo">Chiesa Parrocchiale dei Santi Giacomo e Filippo · Taggia</p>
      </div>

      {/* -------------------- CARDS -------------------- */}
      <div className="attivita-lista">
        {attivita.map((a, i) => (
          <div key={i} className="attivita-card">
            <div className="attivita-card-icona">{a.icona}</div>
            <div className="attivita-card-corpo">
              <h2 className="attivita-card-titolo">{a.titolo}</h2>
              <div className="attivita-card-meta">
                <span>🗓 {a.quando}</span>
                <span>👤 {a.chi}</span>
              </div>
              <p className="attivita-card-descrizione">{a.descrizione}</p>
            </div>
          </div>
        ))}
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

export default Attivita
