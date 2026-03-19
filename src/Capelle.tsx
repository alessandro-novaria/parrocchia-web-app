import { useState, useRef, useEffect } from 'react'
import './Capelle.css'
import Home from './Home'
import Chiesa from './Chiesa'

/* -------------------- DATI OPERE -------------------- */
const opere = [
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

/* Lista di oggetti pallino sull'SVG */
const palliniSVG = [
  { cx: 109, cy: 25, operaIndex: 0 },
  { cx: 121, cy: 50, operaIndex: -1 },
  { cx: 109, cy: 75, operaIndex: 1 },
]

type Messaggio = { mittente: 'utente' | 'bot', testo: string }

/* -------------------- APP -------------------- */
function App() {
  const [pagina, setPagina] = useState<'home' | 'chiesa' | 'opera'>('home')
  const [operaAttiva, setOperaAttiva] = useState(0)
  const [sezioneAttiva, setSezioneAttiva] = useState<'cappelle' | 'orari' | 'attivita' | null>(null)
  const [menuAperto, setMenuAperto] = useState(false)
  const [chatAperta, setChatAperta] = useState(false)
  const [chatLarghezza, setChatLarghezza] = useState(50)
  const [isDragging, setIsDragging] = useState(false)
  const [messaggi, setMessaggi] = useState<Messaggio[]>([])
  const [inputTesto, setInputTesto] = useState('')
  const fineMessaggi = useRef<HTMLDivElement>(null)

  const opera = opere[operaAttiva]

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

  /* Scrolla in basso quando arriva un nuovo messaggio */
  useEffect(() => { 
    fineMessaggi.current?.scrollIntoView({ behavior: 'smooth' }) 
  }, [messaggi])

  /* Resize della chat solo su desktop */
  useEffect(() => {
    function onMove(e: MouseEvent) {
      const nuova = ((window.innerWidth - e.clientX) / window.innerWidth) * 100
      setChatLarghezza(Math.max(25, Math.min(70, nuova)))
    }

    function onUp() { 
      setIsDragging(false) 
    }

    if (isDragging) {
      document.addEventListener('mousemove', onMove)
      document.addEventListener('mouseup', onUp)
    }

    return () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
  }, [isDragging])

  /* Invia una domanda e scrive una risposta */
  function invia(domanda: string, risposta?: string) {
    const rispostaBot = risposta ?? "Risposta default generica"
    setMessaggi(prev => [...prev, { mittente: 'utente', testo: domanda }, { mittente: 'bot', testo: rispostaBot }])
    setInputTesto('')
  }

  /* -------------------- RETURN -------------------- */
  if (pagina === 'home') return (
    <Home
      onVaiChiesa={() => setPagina('chiesa')}
      onHome={() => setPagina('home')}
    />
  )

  if (pagina === 'chiesa') return (
    <Chiesa
      opere={opere}
      onApriOpera={(i) => { setOperaAttiva(i); setPagina('opera') }}
      onHome={() => setPagina('home')}
      onVaiChiesa={() => setPagina('chiesa')}
    />
  )

  return (
    <>

    {/* -------------------- BARRA -------------------- */}
    <nav className="navbar">

      {/* Logo + home */}
      <div className="navbar-logo">
        <button className="navbar-home-btn" onClick={() => setPagina('home')}>
          <img src="/img/logo1.png" alt="Logo" className="navbar-logo-img" />
          <span className="navbar-titolo">
            Santuario della<br />Madonna Miracolosa
          </span>
        </button>
      </div>

      {/* Voci di navigazione */}
      <div className="navbar-voci">
        <button className="navbar-voce-btn" onClick={() => setPagina('home')}>Home</button>
        <button className="navbar-voce-btn attiva" onClick={() => setPagina('chiesa')}>Chiesa</button>
        <button className="navbar-voce-btn">Orari</button>
        <button className="navbar-voce-btn">Attività</button>
      </div>
      <button className="navbar-hamburger" onClick={() => setMenuAperto(true)}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
      </button>

      {/* Bandiera lingua */}
      {/*<div className="navbar-destra">
        <div className="bandiera-cerchio">
          <svg viewBox="0 0 30 30" width="30" height="30">
            <rect x="0"  y="0" width="10" height="30" fill="#009246"/>
            <rect x="10" y="0" width="10" height="30" fill="white"/>
            <rect x="20" y="0" width="10" height="30" fill="#ce2b37"/>
          </svg>
        </div>
      </div>*/}

    </nav>

    {/* Menu laterale mobile */}
    {menuAperto && <div className="menu-overlay" onClick={() => setMenuAperto(false)} />}
    <div className={`menu-laterale${menuAperto ? ' aperto' : ''}`}>
      <button className="menu-chiudi" onClick={() => setMenuAperto(false)}>✕</button>
      <button className="menu-voce" onClick={() => { setPagina('home'); setMenuAperto(false) }}>Home</button>
      <button className="menu-voce attiva" onClick={() => { setPagina('chiesa'); setMenuAperto(false) }}>Cappelle</button>
      <button className="menu-voce">Orari</button>
      <button className="menu-voce">Attività</button>
    </div>

    <div className={`layout-contenitore${chatAperta ? ' chat-aperta' : ''}`}>

      {/* -------------------- PAGINA OPERA -------------------- */}
      <div className="colonna-sinistra">
      <div className="pagina-opera">

        {/* Titolo e sottotitolo */}
        <div className="intestazione">
          <h1 className="titolo-opera">{opera.titolo}</h1>
          <p className="sottotitolo">
            {opera.periodo} · {opera.autore}
          </p>
        </div>

        <hr className="separatore"/>

        {/* Descrizione e immagine */}
        <div className="corpo">
          <img className="immagine-opera" src={opera.immagine} alt={opera.titolo}/>
          <p className="descrizione">{opera.descrizione}</p>
        </div>

        {/* Riquadro con le info principali */}
        <div className="riquadro-info">
          <h3 className="riquadro-titolo">Informazioni sull'opera</h3>
          <table className="tabella-info">
            <tbody>
              <tr>
                <td className="info-etichetta">Autore</td>
                <td className="info-valore">{opera.autore}</td>
              </tr>
              <tr>
                <td className="info-etichetta">Anno</td>
                <td className="info-valore">{opera.anno}</td>
              </tr>
              <tr>
                <td className="info-etichetta">Periodo</td>
                <td className="info-valore">{opera.periodo}</td>
              </tr>
              <tr>
                <td className="info-etichetta">Dimensioni</td>
                <td className="info-valore">{opera.dimensioni}</td>
              </tr>
              <tr>
                <td className="info-etichetta">Ubicazione</td>
                <td className="info-valore">{opera.ubicazione}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* -------------------- MAPPA -------------------- */}
        <div className="mappa-contenitore">
          <img className="mappa-immagine" src="public/img/planimetria.png" alt="Planimetria della chiesa" />
          <svg className="mappa-svg" viewBox="0 0 190 100" preserveAspectRatio="none">
            {/* Percorso verticale */}
            <polyline
              points="109,25  109,75"
              fill="none"
              stroke="#7b28d9"
              strokeWidth="0.6"
            />
            {/* Percorso orizzontale */}
            <line x1="119" y1="50" x2="109" y2="50" stroke="#7b28d9" strokeWidth="0.6" />

            {/* Pallini — cliccabili se collegati a un'opera */}
            {palliniSVG.map((p, i) => (
              <circle
                key={i}
                cx={p.cx}
                cy={p.cy}
                r="2"
                fill={operaAttiva === p.operaIndex ? "#7b28d9" : "white"}
                stroke="#7b28d9"
                strokeWidth="0.8"
                style={{ cursor: p.operaIndex >= 0 ? 'pointer' : 'default' }}
                onClick={() => {
                  if (p.operaIndex >= 0) {
                    setOperaAttiva(p.operaIndex);
                    setChatAperta(false);
                  }
              }}
              />
            ))}
          </svg>
        </div>

      </div>
      </div>

      {/* Handle drag per ridimensionare - solo su desktop */}
      {chatAperta && (
        <div
          className={`resize-handle${isDragging ? ' dragging' : ''}`}
          onMouseDown={() => setIsDragging(true)}
        />
      )}

      {/* -------------------- CHAT -------------------- */}
      {chatAperta && (
        <div className="pannello-chat" style={{ '--chat-larghezza': `${chatLarghezza}%` } as React.CSSProperties}>
          <div className="chat-intestazione">
            <span>Assistente AI</span>
            <button className="chat-chiudi" onClick={() => setChatAperta(false)}>✕</button>
          </div>

          <div className="chat-corpo">
            {/* Domande suggerite */}
            {(<div className="chat-domande-suggerite">
                <p className="chat-suggerite-titolo">Domande suggerite</p>
                {opera.domande.map((d, i) => (
                  <button key={i} className="chat-domanda-btn" onClick={() => invia(d.testo, d.risposta)}>
                    {d.testo}
                  </button>
                ))}
              </div>
            )}

            {/* Messaggi della conversazione */}
            {messaggi.map((m, i) => (
              <div key={i} className={`chat-messaggio chat-messaggio-${m.mittente}`}>
                {m.testo}
              </div>
            ))}
            <div ref={fineMessaggi} />
          </div>

          <div className="chat-input-area">
            <input
              className="chat-input"
              type="text"
              placeholder="Scrivi una domanda..."
              value={inputTesto}
              onChange={e => setInputTesto(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && inputTesto.trim()) invia(inputTesto.trim()) }}
            />
            <button className="chat-invia" onClick={() => { if (inputTesto.trim()) invia(inputTesto.trim()) }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </div>
        </div>
      )}

    </div>

    {/* Bottone chat (sempre visibile, fuori dal layout) */}
    {!chatAperta && <button className="bottone-chat" onClick={() => setChatAperta(true)}>
      <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    </button>}

    </>
  )
}

export default App
