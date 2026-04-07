import { useState, useEffect } from 'react'
import './style/App.css'
import Home from './pages/Home'
import Chiesa from './pages/Chiesa'
import Attivita from './pages/Attivita'
import Opere from './pages/Opere'

/* -------------------- DATI OPERE -------------------- */
const opereDatiIniziali = [
  {
    pallino: 0,
    titolo: "CAPPELLA DI SAN BENEDETTO REVELLI",
    autore: "Giovanni Filippo Marvaldi",
    periodo: "XV secolo",
    anno: "1625/1733",
    dimensioni: "246 × 243 cm",
    ubicazione: "Santuario della madonna miracolosa, Taggia",
    descrizione: `Fondata agli albori del XV secolo da committenza privata, divenne presto il luogo della devozione comunitaria di Taggia, in quanto riferita al Santo protettore Benedetto Revelli. Vescovo di Albenga e autore, secondo le intenzioni popolari, di numerosi interventi salvifici nei confronti della città, Benedetto guadagnò un vastissimo seguito popolare. Ne sono testimonianza gli imponenti festeggiamenti in corso ogni anno a febbraio: nella notte dei fuochi e dei furgari si ricordano i tempi barbari degli assalti pirateschi; nel giorno del corteo storico si riporta in scena l'istituzione della tradizionale processione religiosa ex-voto. Nel 1625 infatti, durante la guerra dei trent'anni, a seguito della salvezza garantita da San Benedetto in occasione di un attacco di truppe franco-sabaude, si decise la processione di ringraziamento tuttora in vigore.

Il ruolo comunitario "di altare civico" della cappella di San Benedetto è annunciato dalla balaustra, abbellita da angeli, che si protende nella navata. L'altare, messo in opera da Giovanni Filippo Marvaldi nel 1733, si rivela all'esame una manifattura preziosa e aggiornata, con un largo uso di marmo, alabastro e stucchi.

La pala, opera di un ignoto pittore ligure della fine del seicento, raffigura i Santi Benedetto Revelli, Domenico e Francesco Saverio. La presenza di San Domenico accanto a quella del titolare della cappella è giustificata dalla secolare presenza dell'ordine dei padri predicatori a Taggia. Francesco Saverio fu oggetto di particolare devozione da parte della munifica famiglia Lercari (testimoniata anche in altri modi in altrettanti luoghi della città, come l'istituzione della chiesa omonima in Reg. Levà, o la scelta pittorica di tematiche di stringente attinenza alla figura di Francesco Saverio nella chiesa della Santissima Trinità, di nuovo largamente finanziata dalla stessa famiglia).

La cappella ospita anche il dipinto, anch'esso di pittore ligure ignoto, dedicato ai santi protettori dei muratori e scalpellini Santi Quattro Coronati, la cui devozione venne associata all'altare nel XVIII secolo.

Si conservano qui alcuni importanti oggetti di culto: l'urna reliquiario in argento e vetro per il corpo di San Benedetto; due reliquiari a busto tradizionalmente attribuiti a livello locale a Salvatore Revelli, scultore tabiese del primo '800 assurto ad una certa fama anche nell'ambito romano e localmente celebrato.`,
    immagine: "public/img/fotoProva.jpg",
    domande: [
      {
        testo: "Chi ha commissionato la cappella?",
        risposta: "La cappella fu fondata agli albori del XV secolo da committenza privata, diventando presto luogo di devozione comunitaria di Taggia in quanto riferita al Santo protettore Benedetto Revelli."
      },
      {
        testo: "Cosa raffigura la pala d'altare?",
        risposta: "La pala, opera di un ignoto pittore ligure della fine del Seicento, raffigura i Santi Benedetto Revelli, Domenico e Francesco Saverio."
      },
      {
        testo: "Perché San Francesco Saverio è presente?",
        risposta: "Francesco Saverio fu oggetto di particolare devozione da parte della munifica famiglia Lercari, che finanziò largamente la cappella e diversi altri luoghi sacri della città."
      },
    ]
  },
  {
    pallino: 2,
    titolo: "CAPPELLA DEI SANTI ANDREA, GIUSEPPE E ELIGIO",
    autore: "Maurizio Carrega",
    periodo: "XVI–XVIII secolo",
    anno: "1578 / 1785",
    dimensioni: "n.d.",
    ubicazione: "Santuario della madonna miracolosa, Taggia",
    descrizione: `Fondata nel 1578 ed inizialmente dedicata al solo Sant'Andrea, vide aggiungersi la devozione a San Giuseppe da parte della compagnia dei moribondi, seguita nel 1579 da quella a Sant'Eligio patrono dei mulattieri e maniscalchi; quest'ultimo, venerato a livello locale col nome di Sant'Alò, era celebrato con una benedizione, da parte del parroco, agli animali da soma cui seguiva una corsa detta "dei Barberi" lungo le vie cittadine.

Al centro dell'altare, si trova l'ancona di Maurizio Carrega Madonna con Gesù Bambino e Santi Andrea, Giuseppe e Eligio del 1785: questa si colloca perfettamente nella produzione del pittore portorino, buon interprete del gusto barocco classico romano, amato dalla committenza tabiese sullo scorcio del XVIII secolo. Dalla sua bottega furono poi eseguiti, verosimilmente negli stessi anni, i due dipinti laterali a corredo della cappella: il Matrimonio della Vergine e L'incontro di Maria e Giuseppe.`,
    immagine: "public/img/fotoProva1.jpg",
    domande: [
      {
        testo: "A chi è dedicata la cappella?",
        risposta: "La cappella è dedicata ai Santi Andrea, Giuseppe e Eligio. Fondata nel 1578 dedicata al solo Sant'Andrea, vi si aggiunse la devozione a San Giuseppe e poi, nel 1579, a Sant'Eligio, patrono dei mulattieri e maniscalchi, venerato localmente come Sant'Alò."
      },
      {
        testo: "Chi ha dipinto l'ancona centrale?",
        risposta: "L'ancona centrale è opera di Maurizio Carrega del 1785, pittore portorino buon interprete del gusto barocco classico romano, molto amato dalla committenza tabiese nel XVIII secolo."
      },
      {
        testo: "Cosa raffigura il dipinto principale?",
        risposta: "Il dipinto principale raffigura la Madonna con Gesù Bambino e i Santi Andrea, Giuseppe e Eligio."
      },
    ]
  }
]

/* -------------------- DATI ATTIVITÀ -------------------- */
interface AttivitaItem {
  titolo: string
  icona: string
  quando: string
  chi: string
  descrizione: string
}

const attivitaDatiIniziali: AttivitaItem[] = [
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

export type Messaggio = { mittente: 'utente' | 'bot', testo: string }

/* -------------------- APP -------------------- */
function App() {
  const [pagina, setPagina] = useState<'home' | 'chiesa' | 'opera' | 'attivita'>('home')
  const [operaAttiva, setOperaAttiva] = useState(0)
  const [chatAperta, setChatAperta] = useState(false)
  const [chatLarghezza, setChatLarghezza] = useState(50)
  const [isDragging, setIsDragging] = useState(false)
  const [messaggi, setMessaggi] = useState<Messaggio[]>([])
  const [inputTesto, setInputTesto] = useState('')
  const [visitati, setVisitati] = useState<Set<number>>(new Set())
  const [opere, setOpere] = useState(opereDatiIniziali)
  const [attivita, setAttivita] = useState(attivitaDatiIniziali)

  const [isAdmin, setIsAdmin] = useState(false)
  const [mostraLogin, setMostraLogin] = useState(false)
  const [loginUtente, setLoginUtente] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginErrore, setLoginErrore] = useState(false)

  function handleLogin() {
    if (loginUtente === 'a' && loginPassword === 'n') {
      setIsAdmin(true)
      setMostraLogin(false)
      setLoginErrore(false)
      setLoginUtente('')
      setLoginPassword('')
    } else {
      setLoginErrore(true)
    }
  }

  function renderModal() {
    return (
      <div className="modal-overlay" onClick={() => { setMostraLogin(false); setLoginErrore(false) }}>
        <div className="modal-box" onClick={e => e.stopPropagation()}>
          <h2 className="modal-titolo">Accesso amministratori</h2>
          <input
            className="modal-campo"
            type="text"
            placeholder="Nome utente"
            value={loginUtente}
            onChange={e => setLoginUtente(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleLogin() }}
          />
          <input
            className="modal-campo"
            type="password"
            placeholder="Password"
            value={loginPassword}
            onChange={e => setLoginPassword(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleLogin() }}
          />
          {loginErrore && <p className="modal-errore">Credenziali non valide.</p>}
          <div className="modal-bottoni">
            <button className="modal-btn-annulla" onClick={() => { setMostraLogin(false); setLoginErrore(false) }}>Annulla</button>
            <button className="modal-btn-accedi" onClick={handleLogin}>Accedi</button>
          </div>
        </div>
      </div>
    )
  }

  function renderMatita() {
    return (
      <button className="matita-btn" title="Modifica pagina">
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7a5a5a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      </button>
    )
  }

  /* Torna sempre in cima quando si cambia pagina */
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pagina])

  /* Resetta la chat e torna in cima quando si cambia opera */
  useEffect(() => {
    setMessaggi([])
    setInputTesto('')
    window.scrollTo(0, 0)
  }, [operaAttiva])

  /* Segna la cappella come visitata quando è attiva */
  useEffect(() => {
    if (pagina === 'opera') {
      setVisitati(prev => new Set(prev).add(operaAttiva))
    }
  }, [operaAttiva, pagina])

  /* Resize della chat solo su desktop */
  useEffect(() => {
    function onMove(e: MouseEvent) {
      const nuova = ((window.innerWidth - e.clientX) / window.innerWidth) * 100
      setChatLarghezza(Math.max(25, Math.min(70, nuova)))
    }
    function onUp() { setIsDragging(false) }

    if (isDragging) {
      document.addEventListener('mousemove', onMove)
      document.addEventListener('mouseup', onUp)
    }
    return () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
  }, [isDragging])

  function invia(domanda: string, risposta?: string) {
    const rispostaBot = risposta ?? "Risposta default generica"
    setMessaggi(prev => [...prev, { mittente: 'utente', testo: domanda }, { mittente: 'bot', testo: rispostaBot }])
    setInputTesto('')
  }

  /* -------------------- ROUTING -------------------- */
  if (pagina === 'home') return (
    <>
      <Home
        onVaiChiesa={() => setPagina('chiesa')}
        onHome={() => setPagina('home')}
        onVaiAttivita={() => setPagina('attivita')}
        onApriAdmin={() => setMostraLogin(true)}
      />
      {mostraLogin && renderModal()}
      {isAdmin && renderMatita()}
    </>
  )

  if (pagina === 'chiesa') return (
    <>
      <Chiesa
        opere={opere}
        onApriOpera={(i) => { setOperaAttiva(i); setPagina('opera') }}
        onHome={() => setPagina('home')}
        onVaiChiesa={() => setPagina('chiesa')}
        onVaiAttivita={() => setPagina('attivita')}
        onApriAdmin={() => setMostraLogin(true)}
        isAdmin={isAdmin}
        onEliminaOpera={(i) => setOpere(prev => prev.filter((_, idx) => idx !== i))}
        onAggiungiOpera={() => { }}
      />
      {mostraLogin && renderModal()}
      {isAdmin && renderMatita()}
    </>
  )

  if (pagina === 'attivita') return (
    <>
      <Attivita
        attivita={attivita}
        isAdmin={isAdmin}
        onEliminaAttivita={(i) => setAttivita(prev => prev.filter((_, idx) => idx !== i))}
        onAggiungiAttivita={() => { }}
        onHome={() => setPagina('home')}
        onVaiChiesa={() => setPagina('chiesa')}
        onVaiAttivita={() => setPagina('attivita')}
        onApriAdmin={() => setMostraLogin(true)}
      />
      {mostraLogin && renderModal()}
      {isAdmin && renderMatita()}
    </>
  )

  return (
    <>
      <Opere
        opera={opere[operaAttiva]}
        operaAttiva={operaAttiva}
        onCambiaOpera={(i) => { setOperaAttiva(i); setChatAperta(false) }}
        visitati={visitati}
        chatAperta={chatAperta}
        onApriChat={() => setChatAperta(true)}
        onChiudiChat={() => setChatAperta(false)}
        chatLarghezza={chatLarghezza}
        onResizeStart={() => setIsDragging(true)}
        isDragging={isDragging}
        messaggi={messaggi}
        inputTesto={inputTesto}
        onInputChange={setInputTesto}
        onInvia={invia}
        onHome={() => setPagina('home')}
        onVaiChiesa={() => setPagina('chiesa')}
        onVaiAttivita={() => setPagina('attivita')}
        onApriAdmin={() => setMostraLogin(true)}
      />
      {mostraLogin && renderModal()}
      {isAdmin && renderMatita()}
    </>
  )
}

export default App