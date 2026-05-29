import { useState, useEffect } from 'react'
import { useRevalidator } from 'react-router-dom'
import { fetchAdminInfo, cambiaUsername, cambiaEmail, cambiaPassword, modificaInfoChiesa, modificaOrariApertura, uploadLogo, eliminaLogo, cercaCoordinate, uploadPlanimetria, eliminaPlanimetria } from '../api'
import type { InfoChiesa, OrarioApertura, RisultatoCerca } from '../api'
import { useAdmin } from '../AdminContext'
import CampoPassword from './CampoPassword'
import RequisitPassword from './RequisitPassword'
import MappaLeaflet from './MappaLeaflet'
import { passwordValida } from '../utils/password'

const ORDINE_GIORNI: Record<string, number> = {
  'Lunedì': 0, 'Martedì': 1, 'Mercoledì': 2, 'Giovedì': 3,
  'Venerdì': 4, 'Sabato': 5, 'Domenica': 6
}
function ordinaGiorni(orari: OrarioApertura[]): OrarioApertura[] {
  return [...orari].sort((a, b) => (ORDINE_GIORNI[a.giorno] ?? 99) - (ORDINE_GIORNI[b.giorno] ?? 99))
}

interface Props {
  info: InfoChiesa | null
  orari: OrarioApertura[]
  setInfo: (info: InfoChiesa) => void
  setOrari: (orari: OrarioApertura[]) => void
  onChiudi: () => void
}

//* ----------------------------------------------------------------------------------------------------
//* Componente AreaPersonale
function AreaPersonale({ info, orari, setInfo, setOrari, onChiudi }: Props) {
  const { onLogout, logoChiesa, logoDiocesi, logoFavicon, setLogoChiesa, setLogoDiocesi, setLogoFavicon } = useAdmin()
  const revalidator = useRevalidator()

  type Vista = 'principale' | 'username' | 'email' | 'password' | 'chiesa' | 'orari' | 'loghi' | 'planimetria'
  const [vista, setVista] = useState<Vista>('principale')
  const [mostraConfermaLogout, setMostraConfermaLogout] = useState(false)

  // State per le info dell'admin
  const [adminUsername, setAdminUsername] = useState('')
  const [adminEmail, setAdminEmail] = useState('')

  // State per i form di modifica username/email/password
  const [formPassword, setFormPassword] = useState('')
  const [formCampo, setFormCampo] = useState('')
  const [formNuovaPassword, setFormNuovaPassword] = useState('')
  const [formConfermaPassword, setFormConfermaPassword] = useState('')
  const [errore, setErrore] = useState('')
  const [successo, setSuccesso] = useState(false)
  const [caricamento, setCaricamento] = useState(false)

  // State per i form loghi
  type StatoFormLogo = { file: File | null; nome: string; dimensione: number | null; dimensione_nome: number | null; errore: string; successo: boolean; caricamento: boolean }
  const logoVuoto: StatoFormLogo = { file: null, nome: '', dimensione: null, dimensione_nome: null, errore: '', successo: false, caricamento: false }
  const [formLogoChiesa, setFormLogoChiesa] = useState<StatoFormLogo>(logoVuoto)
  const [formLogoDiocesi, setFormLogoDiocesi] = useState<StatoFormLogo>(logoVuoto)
  const [formLogoFavicon, setFormLogoFavicon] = useState<StatoFormLogo>(logoVuoto)
  const [mostraModificaChiesa, setMostraModificaChiesa] = useState(false)
  const [mostraModificaDiocesi, setMostraModificaDiocesi] = useState(false)
  const [mostraModificaFavicon, setMostraModificaFavicon] = useState(false)
  const [previewChiesa, setPreviewChiesa] = useState<string | null>(null)
  const [previewDiocesi, setPreviewDiocesi] = useState<string | null>(null)
  const [previewFavicon, setPreviewFavicon] = useState<string | null>(null)

  // State per la planimetria
  const [filePlanimetria, setFilePlanimetria] = useState<File | null>(null)
  const [previewPlanimetria, setPreviewPlanimetria] = useState<string | null>(null)
  const [formPlanimetriaDimensione, setFormPlanimetriaDimensione] = useState<number | null>(null)
  const [formPlanimetriaOrizzontale, setFormPlanimetriaOrizzontale] = useState(false)
  const [errorePlanimetria, setErrorePlanimetria] = useState('')
  const [caricamentoPlanimetria, setCaricamentoPlanimetria] = useState(false)
  const [mostraModificaPlanimetria, setMostraModificaPlanimetria] = useState(false)

  // State per il form modifica orari apertura
  const [formOrari, setFormOrari] = useState<OrarioApertura[]>([])
  const [erroreOrari, setErroreOrari] = useState('')
  const [successoOrari, setSuccessoOrari] = useState(false)
  const [caricamentoOrari, setCaricamentoOrari] = useState(false)

  // State per il form modifica info chiesa (campi testo)
  const [formNome, setFormNome] = useState('')
  const [formIndirizzo, setFormIndirizzo] = useState('')
  const [formTelefono, setFormTelefono] = useState('')
  const [formAnno, setFormAnno] = useState('')
  const [formStile, setFormStile] = useState('')
  const [formProvincia, setFormProvincia] = useState('')
  const [erroreChiesa, setErroreChiesa] = useState('')
  const [successoChiesa, setSuccessoChiesa] = useState(false)
  const [caricamentoChiesa, setCaricamentoChiesa] = useState(false)

  // State per la sezione posizione mappa (separata)
  const [cercaPosizioneQuery, setCercaPosizioneQuery] = useState('')
  const [risultatiCerca, setRisultatiCerca] = useState<RisultatoCerca[]>([])
  const [errorePosizione, setErrorePosizione] = useState('')
  const [caricamentoCerca, setCaricamentoCerca] = useState(false)
  const [latManuale, setLatManuale] = useState('')
  const [lonManuale, setLonManuale] = useState('')
  const [caricamentoPosizione, setCaricamentoPosizione] = useState(false)
  const [successoPosizione, setSuccessoPosizione] = useState(false)

  // UseEffect per fetchare le info dell'admin all'apertura dell'area personale
  useEffect(() => {
    fetchAdminInfo().then(dati => {
      setAdminUsername(dati.username)
      setAdminEmail(dati.email)
    })
  }, [])

  //* ----------------------------------------------------------------------------------------------------
  //* Funzioni
  // Funzione per aprire una vista specifica dell'area personale, resettando i form e gli stati associati
  function apriVista(v: Vista) {
    setFormPassword('')
    setFormCampo('')
    setFormNuovaPassword('')
    setFormConfermaPassword('')
    setErrore('')
    setSuccesso(false)
    if (v === 'loghi') {
      setFormLogoChiesa({ file: null, nome: logoChiesa?.nome ?? '', dimensione: logoChiesa?.dimensione ?? null, dimensione_nome: logoChiesa?.dimensione_nome ?? null, errore: '', successo: false, caricamento: false })
      setFormLogoDiocesi({ file: null, nome: logoDiocesi?.nome ?? '', dimensione: logoDiocesi?.dimensione ?? null, dimensione_nome: logoDiocesi?.dimensione_nome ?? null, errore: '', successo: false, caricamento: false })
      setFormLogoFavicon({ ...logoVuoto })
      setMostraModificaChiesa(false)
      setMostraModificaDiocesi(false)
      setMostraModificaFavicon(false)
      setPreviewChiesa(null)
      setPreviewDiocesi(null)
      setPreviewFavicon(null)
    }
    if (v === 'orari') {
      setFormOrari(ordinaGiorni(orari).map(o => ({ ...o })))
      setErroreOrari('')
      setSuccessoOrari(false)
    }
    if (v === 'chiesa' && info) {
      setFormNome(info.nome)
      setFormIndirizzo(info.indirizzo)
      setFormTelefono(info.telefono)
      setFormAnno(info.anno_inaugurazione)
      setFormStile(info.stile)
      setFormProvincia(info.provincia)
      setErroreChiesa('')
      setSuccessoChiesa(false)
      setCercaPosizioneQuery('')
      setRisultatiCerca([])
      setErrorePosizione('')
      setLatManuale(info.latitudine?.toString() ?? '')
      setLonManuale(info.longitudine?.toString() ?? '')
      setSuccessoPosizione(false)
    }
    if (v === 'planimetria') {
      setFilePlanimetria(null)
      if (previewPlanimetria) { URL.revokeObjectURL(previewPlanimetria); setPreviewPlanimetria(null) }
      setFormPlanimetriaDimensione(info?.planimetria_dimensione ?? null)
      setFormPlanimetriaOrizzontale(info?.planimetria_orizzontale ?? false)
      setErrorePlanimetria('')
      setMostraModificaPlanimetria(false)
    }
    setVista(v)
  }

  // Funzione per gestire il logout, chiudendo l'area personale e mostrando la conferma logout
  async function salvaOrari() {
    setCaricamentoOrari(true)
    setErroreOrari('')
    try {
      const aggiornati = await modificaOrariApertura(formOrari.map(({ id, ore }) => ({ id, ore })))
      setOrari(ordinaGiorni(aggiornati))
      setSuccessoOrari(true)
    }
    catch {
      setErroreOrari('Errore di connessione, riprova.')
    }
    finally {
      setCaricamentoOrari(false)
    }
  }

  // Funzione per salvare un logo (chiesa, diocesi o favicon) a seconda del tipo, gestendo i form e gli stati associati
  async function salvaLogo(tipo: 'chiesa' | 'diocesi' | 'favicon') {
    const form = tipo === 'chiesa' ? formLogoChiesa : tipo === 'diocesi' ? formLogoDiocesi : formLogoFavicon
    const setForm = tipo === 'chiesa' ? setFormLogoChiesa : tipo === 'diocesi' ? setFormLogoDiocesi : setFormLogoFavicon
    setForm(p => ({ ...p, caricamento: true, errore: '' }))
    try {
      const aggiornato = await uploadLogo(tipo, form.file, form.nome, form.dimensione, form.dimensione_nome)
      if (tipo === 'chiesa') {
        setLogoChiesa(aggiornato);
        setMostraModificaChiesa(false)
      }
      else if (tipo === 'diocesi') {
        setLogoDiocesi(aggiornato);
        setMostraModificaDiocesi(false)
      }
      else {
        setLogoFavicon(aggiornato);
        setMostraModificaFavicon(false)
      }
      setForm(p => ({ ...p, successo: false, caricamento: false }))
    }
    catch {
      setForm(p => ({ ...p, errore: 'Errore di connessione, riprova.', caricamento: false }))
    }
  }

  // Funzione per rimuovere un logo (chiesa, diocesi o favicon) a seconda del tipo, gestendo i form e gli stati associati
  async function rimuoviLogo(tipo: 'chiesa' | 'diocesi' | 'favicon') {
    try {
      await eliminaLogo(tipo)
      if (tipo === 'chiesa') setLogoChiesa(null)
      else if (tipo === 'diocesi') setLogoDiocesi(null)
      else setLogoFavicon(null)
    }
    catch {
      // errore silenzioso — poco probabile, il file potrebbe già non esserci
    }
  }

  // Carica o aggiorna la planimetria (file + dimensione + orientamento)
  async function salvaPlanimetria() {
    setCaricamentoPlanimetria(true)
    setErrorePlanimetria('')
    try {
      const aggiornata = await uploadPlanimetria(filePlanimetria, formPlanimetriaDimensione, formPlanimetriaOrizzontale)
      setInfo(aggiornata)
      setMostraModificaPlanimetria(false)
      setFilePlanimetria(null)
      if (previewPlanimetria) { URL.revokeObjectURL(previewPlanimetria); setPreviewPlanimetria(null) }
      revalidator.revalidate()
    }
    catch {
      setErrorePlanimetria('Errore di connessione, riprova.')
    }
    finally {
      setCaricamentoPlanimetria(false)
    }
  }

  // Rimuove completamente la planimetria
  async function rimuoviPlanimetria() {
    try {
      const aggiornata = await eliminaPlanimetria()
      setInfo(aggiornata)
      revalidator.revalidate()
    }
    catch {
      // errore silenzioso
    }
  }

  // Salva i campi testo della chiesa (indirizzo, telefono ecc.) preservando le coordinate esistenti
  async function salvaChiesa() {
    if (!info) return
    setCaricamentoChiesa(true)
    setErroreChiesa('')
    try {
      const aggiornata = await modificaInfoChiesa(info.id, {
        nome: formNome.trim(),
        indirizzo: formIndirizzo.trim(),
        telefono: formTelefono.trim(),
        anno_inaugurazione: formAnno.trim(),
        stile: formStile.trim(),
        provincia: formProvincia.trim(),
        latitudine: info.latitudine,
        longitudine: info.longitudine,
      })
      setInfo(aggiornata)
      setSuccessoChiesa(true)
    }
    catch {
      setErroreChiesa('Errore di connessione, riprova.')
    }
    finally {
      setCaricamentoChiesa(false)
    }
  }

  // Cerca coordinate tramite Nominatim usando il campo di ricerca della sezione mappa
  async function handleCercaPosizione() {
    if (!cercaPosizioneQuery.trim()) return
    setCaricamentoCerca(true)
    setErrorePosizione('')
    setRisultatiCerca([])
    try {
      const risultati = await cercaCoordinate(cercaPosizioneQuery.trim())
      if (risultati.length === 0) setErrorePosizione('Nessun risultato trovato. Prova con un nome diverso o inserisci le coordinate manualmente.')
      else setRisultatiCerca(risultati)
    }
    catch {
      setErrorePosizione('Errore di connessione, riprova.')
    }
    finally {
      setCaricamentoCerca(false)
    }
  }

  // Salva la posizione sulla mappa (lat/lon) preservando i campi testo esistenti
  async function salvaPosizione() {
    if (!info) return
    const lat = parseFloat(latManuale)
    const lon = parseFloat(lonManuale)
    if (isNaN(lat) || isNaN(lon)) { setErrorePosizione('Coordinate non valide.'); return }
    setCaricamentoPosizione(true)
    setErrorePosizione('')
    try {
      const aggiornata = await modificaInfoChiesa(info.id, {
        nome: info.nome,
        indirizzo: info.indirizzo,
        telefono: info.telefono,
        anno_inaugurazione: info.anno_inaugurazione,
        stile: info.stile,
        provincia: info.provincia,
        latitudine: lat,
        longitudine: lon,
      })
      setInfo(aggiornata)
      setSuccessoPosizione(true)
      revalidator.revalidate()
    }
    catch {
      setErrorePosizione('Errore di connessione, riprova.')
    }
    finally {
      setCaricamentoPosizione(false)
    }
  }

  // Funzione per salvare le modifiche a username/email/password a seconda della vista, gestendo i form e gli stati associati
  async function salva() {
    setErrore('')
    setCaricamento(true)
    let esito: string
    if (vista === 'username') {
      if (!formCampo.trim()) {
        setErrore('Inserisci il nuovo username.');
        setCaricamento(false); return
      }
      esito = await cambiaUsername(formCampo, formPassword)
      if (esito === 'ok')
        setAdminUsername(formCampo.trim())

    }
    else if (vista === 'email') {
      if (!formCampo.trim()) {
        setErrore('Inserisci la nuova email.');
        setCaricamento(false);
        return
      }

      esito = await cambiaEmail(formCampo, formPassword)
      if (esito === 'ok')
        setAdminEmail(formCampo.trim())
    }
    else {
      if (!formNuovaPassword.trim()) {
        setErrore('Inserisci la nuova password.');
        setCaricamento(false);
        return
      }
      if (!passwordValida(formNuovaPassword)) {
        setErrore('La password non soddisfa i requisiti.');
        setCaricamento(false);
        return
      }
      esito = await cambiaPassword(formPassword, formNuovaPassword, formConfermaPassword)
    }
    setCaricamento(false)

    if (esito! === 'ok')
      setSuccesso(true)
    else if (esito! === 'password_errata')
      setErrore(vista === 'password' ? 'Password attuale errata.' : 'Password errata.')
    else if (esito! === 'non_coincidono')
      setErrore('Le due password non coincidono.')
    else
      setErrore('Errore di connessione, riprova.')
  }

  //* ----------------------------------------------------------------------------------------------------
  //* Render
  return (
    <>
      {/* Modal area personale */}
      <div className="modal-overlay" onClick={onChiudi}>
        <div className="area-personale-box" onClick={e => e.stopPropagation()}>

          {/* Header con eventuale bottone indietro */}
          <div className="area-personale-header">
            {vista !== 'principale' && (
              <button className="area-personale-back" onClick={() => apriVista('principale')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
            )}
            <h2 className="modal-titolo" style={{ flex: 1 }}>
              {vista === 'principale' && 'Area personale'}
              {vista === 'username' && 'Cambia username'}
              {vista === 'email' && 'Cambia email'}
              {vista === 'password' && 'Cambia password'}
              {vista === 'chiesa' && 'Informazioni chiesa'}
              {vista === 'orari' && 'Orari di apertura'}
              {vista === 'loghi' && 'Loghi'}
              {vista === 'planimetria' && 'Planimetria'}
            </h2>
          </div>

          {/* Vista principale */}
          {vista === 'principale' && (
            <>
              <div className="area-personale-info">
                <div className="area-personale-campo">
                  <span className="area-personale-label">Username</span>
                  <span className="area-personale-valore">{adminUsername}</span>
                </div>
                <div className="area-personale-campo">
                  <span className="area-personale-label">Email</span>
                  <span className="area-personale-valore">{adminEmail}</span>
                </div>
              </div>

              <div className="area-personale-sezione-titolo">Modifica</div>

              <div className="area-personale-azioni">
                <button className="area-personale-voce" onClick={() => apriVista('username')}>
                  Username
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                </button>
                <button className="area-personale-voce" onClick={() => apriVista('email')}>
                  Email
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                </button>
                <button className="area-personale-voce" onClick={() => apriVista('password')}>
                  Password
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                </button>
                <button className="area-personale-voce" onClick={() => apriVista('chiesa')}>
                  Informazioni chiesa
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                </button>
                <button className="area-personale-voce" onClick={() => apriVista('orari')}>
                  Orari di apertura
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                </button>
                <button className="area-personale-voce" onClick={() => apriVista('loghi')}>
                  Loghi
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                </button>
                <button className="area-personale-voce" onClick={() => apriVista('planimetria')}>
                  Planimetria
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                </button>
              </div>

              <button className="area-personale-logout" onClick={() => setMostraConfermaLogout(true)}>
                Logout
              </button>
            </>
          )}

          {/* Vista cambia username */}
          {vista === 'username' && (
            <div className="area-personale-form">
              {successo ? (
                <p className="area-personale-successo">Username aggiornato.</p>
              ) : (
                <>
                  <input className="modal-campo" type="text" placeholder="Nuovo username" value={formCampo} onChange={e => setFormCampo(e.target.value)} />
                  <CampoPassword value={formPassword} onChange={setFormPassword} placeholder="Password attuale" />
                  {errore && <p className="modal-errore">{errore}</p>}
                  <div className="modal-bottoni">
                    <button className="modal-btn-annulla" onClick={() => apriVista('principale')}>Annulla</button>
                    <button className="modal-btn-accedi" onClick={salva} disabled={caricamento}>{caricamento ? 'Salvataggio…' : 'Salva'}</button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Vista cambia email */}
          {vista === 'email' && (
            <div className="area-personale-form">
              {successo ? (
                <p className="area-personale-successo">Email aggiornata.</p>
              ) : (
                <>
                  <input className="modal-campo" type="email" placeholder="Nuova email" value={formCampo} onChange={e => setFormCampo(e.target.value)} />
                  <CampoPassword value={formPassword} onChange={setFormPassword} placeholder="Password attuale" />
                  {errore && <p className="modal-errore">{errore}</p>}
                  <div className="modal-bottoni">
                    <button className="modal-btn-annulla" onClick={() => apriVista('principale')}>Annulla</button>
                    <button className="modal-btn-accedi" onClick={salva} disabled={caricamento}>{caricamento ? 'Salvataggio…' : 'Salva'}</button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Vista cambia password */}
          {vista === 'password' && (
            <div className="area-personale-form">
              {successo ? (
                <p className="area-personale-successo">Password aggiornata.</p>
              ) : (
                <>
                  <CampoPassword value={formPassword} onChange={setFormPassword} placeholder="Password attuale" />
                  <CampoPassword value={formNuovaPassword} onChange={setFormNuovaPassword} placeholder="Nuova password" />
                  <RequisitPassword password={formNuovaPassword} />
                  <CampoPassword value={formConfermaPassword} onChange={setFormConfermaPassword} placeholder="Conferma nuova password" />
                  {errore && <p className="modal-errore">{errore}</p>}
                  <div className="modal-bottoni">
                    <button className="modal-btn-annulla" onClick={() => apriVista('principale')}>Annulla</button>
                    <button className="modal-btn-accedi" onClick={salva} disabled={caricamento}>{caricamento ? 'Salvataggio…' : 'Salva'}</button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Vista modifica informazioni chiesa */}
          {vista === 'chiesa' && (
            <div className="area-personale-form">
              {/* Sezione campi testo */}
              {successoChiesa ? (
                <p className="area-personale-successo">Informazioni aggiornate.</p>
              ) : (
                <>
                  <input className="modal-campo" type="text" placeholder="Nome chiesa" value={formNome} onChange={e => setFormNome(e.target.value)} />
                  <input className="modal-campo" type="text" placeholder="Indirizzo (mostrato nel footer)" value={formIndirizzo} onChange={e => setFormIndirizzo(e.target.value)} />
                  <input className="modal-campo" type="text" placeholder="Telefono" value={formTelefono} onChange={e => setFormTelefono(e.target.value)} />
                  <input className="modal-campo" type="text" placeholder="Anno inaugurazione" value={formAnno} onChange={e => setFormAnno(e.target.value)} />
                  <input className="modal-campo" type="text" placeholder="Stile architettonico" value={formStile} onChange={e => setFormStile(e.target.value)} />
                  <input className="modal-campo" type="text" placeholder="Provincia" value={formProvincia} onChange={e => setFormProvincia(e.target.value)} />
                  {erroreChiesa && <p className="modal-errore">{erroreChiesa}</p>}
                  <div className="modal-bottoni">
                    <button className="modal-btn-annulla" onClick={() => apriVista('principale')}>Annulla</button>
                    <button className="modal-btn-accedi" onClick={salvaChiesa} disabled={caricamentoChiesa}>{caricamentoChiesa ? 'Salvataggio…' : 'Salva'}</button>
                  </div>
                </>
              )}

              {/* Sezione posizione mappa */}
              <div className="loghi-sezione" style={{ marginTop: '1.5rem' }}>
                <p className="loghi-sezione-titolo">Posizione sulla mappa</p>

                {/* Anteprima mappa corrente o in base ai valori dei campi */}
                {(() => {
                  const lat = parseFloat(latManuale)
                  const lon = parseFloat(lonManuale)
                  return !isNaN(lat) && !isNaN(lon)
                    ? <div style={{ marginBottom: '0.75rem' }}><MappaLeaflet lat={lat} lon={lon} altezza="180px" /></div>
                    : null
                })()}

                {successoPosizione && <p className="area-personale-successo" style={{ marginBottom: '0.5rem' }}>Posizione aggiornata.</p>}

                {/* Ricerca tramite nome o indirizzo */}
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem' }}>
                  <input
                    className="modal-campo"
                    type="text"
                    placeholder="Cerca luogo (es. Santuario Madonna Taggia)"
                    value={cercaPosizioneQuery}
                    onChange={e => { setCercaPosizioneQuery(e.target.value); setRisultatiCerca([]) }}
                    onKeyDown={e => { if (e.key === 'Enter') handleCercaPosizione() }}
                    style={{ flex: 1 }}
                  />
                  <button className="modal-btn-accedi" onClick={handleCercaPosizione} disabled={caricamentoCerca} style={{ whiteSpace: 'nowrap' }}>
                    {caricamentoCerca ? '…' : 'Cerca'}
                  </button>
                </div>

                {/* Lista risultati ricerca */}
                {risultatiCerca.length > 0 && (
                  <ul style={{ listStyle: 'none', padding: 0, margin: '0.25rem 0 0.5rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {risultatiCerca.map((r, i) => (
                      <li key={i}>
                        <button
                          onClick={() => { setLatManuale(r.lat.toString()); setLonManuale(r.lon.toString()); setRisultatiCerca([]) }}
                          style={{ width: '100%', textAlign: 'left', background: '#f5f0eb', border: '1px solid #d5c9be', borderRadius: '6px', padding: '0.5rem 0.75rem', cursor: 'pointer', fontSize: '0.8rem', color: '#5a4a3a' }}
                        >
                          {r.nome}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Inserimento manuale coordinate */}
                <p className="area-personale-suggerimento" style={{ margin: '0.5rem 0 0.4rem', textAlign: 'left' }}>
                  Oppure incolla le coordinate da Google Maps (click destro → copia coordinate):
                </p>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input className="modal-campo" type="text" placeholder="Latitudine (es. 43.8476)" value={latManuale} onChange={e => { setLatManuale(e.target.value); setSuccessoPosizione(false) }} style={{ flex: 1 }} />
                  <input className="modal-campo" type="text" placeholder="Longitudine (es. 7.8534)" value={lonManuale} onChange={e => { setLonManuale(e.target.value); setSuccessoPosizione(false) }} style={{ flex: 1 }} />
                </div>

                {errorePosizione && <p className="modal-errore">{errorePosizione}</p>}

                <div className="modal-bottoni" style={{ marginTop: '0.75rem' }}>
                  <button className="modal-btn-accedi" onClick={salvaPosizione} disabled={caricamentoPosizione}>
                    {caricamentoPosizione ? 'Salvataggio…' : 'Salva posizione'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Vista modifica orari apertura */}
          {vista === 'orari' && (
            <div className="area-personale-form">
              {successoOrari ? (
                <p className="area-personale-successo">Orari aggiornati.</p>
              ) : (
                <>
                  {formOrari.map((orario, i) => (
                    <div key={orario.id} className="footer-orari-riga-form">
                      <span className="footer-orari-giorno-label">{orario.giorno}</span>
                      <input
                        className="modal-campo"
                        type="text"
                        value={orario.ore}
                        onChange={e => {
                          const nuovi = [...formOrari]
                          nuovi[i] = { ...nuovi[i], ore: e.target.value }
                          setFormOrari(nuovi)
                        }}
                      />
                    </div>
                  ))}
                  {erroreOrari && <p className="modal-errore">{erroreOrari}</p>}
                  <div className="modal-bottoni">
                    <button className="modal-btn-annulla" onClick={() => apriVista('principale')}>Annulla</button>
                    <button className="modal-btn-accedi" onClick={salvaOrari} disabled={caricamentoOrari}>{caricamentoOrari ? 'Salvataggio…' : 'Salva'}</button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Vista loghi */}
          {vista === 'loghi' && (
            <div className="area-personale-form">

              {/* Logo chiesa */}
              <div className="loghi-sezione">
                <p className="loghi-sezione-titolo">Logo chiesa</p>
                {!mostraModificaChiesa && (
                  <>
                    <div className="logo-preview-area" style={{ position: 'relative' }}>
                      {logoChiesa?.percorso
                        ? <img src={logoChiesa.percorso} alt="Logo chiesa" style={logoChiesa.dimensione ? { width: logoChiesa.dimensione + 'px', maxWidth: 'none', maxHeight: 'none' } : undefined} className="logo-preview-img" />
                        : <span className="logo-preview-vuoto">Nessun logo</span>}
                      {logoChiesa?.nome && <span className="logo-preview-nome" style={logoChiesa.dimensione_nome ? { fontSize: logoChiesa.dimensione_nome + 'px' } : undefined}>{logoChiesa.nome}</span>}
                      {logoChiesa && (
                        <button className="logo-elimina-btn" title="Rimuovi logo" onClick={() => rimuoviLogo('chiesa')}>✕</button>
                      )}
                    </div>
                    <button className="modal-btn-accedi" style={{ width: '100%' }} onClick={() => setMostraModificaChiesa(true)}>Modifica</button>
                  </>
                )}
                {mostraModificaChiesa && (
                  <>
                    <div className="logo-edit-area">
                      <label className="logo-edit-immagine" title="Clicca per cambiare il logo">
                        {previewChiesa || logoChiesa?.percorso
                          ? <img src={previewChiesa ?? logoChiesa!.percorso} alt="Logo" />
                          : <span className="logo-edit-immagine-vuoto">Clicca per<br />aggiungere logo</span>}
                        <input type="file" accept=".png,.jpg,.jpeg,.svg,image/svg+xml" style={{ display: 'none' }}
                          onChange={e => {
                            const f = e.target.files?.[0] ?? null
                            setFormLogoChiesa(p => ({ ...p, file: f }))
                            if (f) { if (previewChiesa) URL.revokeObjectURL(previewChiesa); setPreviewChiesa(URL.createObjectURL(f)) }
                          }}
                        />
                      </label>
                      <textarea className="logo-edit-nome" placeholder="Nome (opzionale, vai a capo con Invio)"
                        value={formLogoChiesa.nome} onChange={e => setFormLogoChiesa(p => ({ ...p, nome: e.target.value }))} />
                    </div>
                    <div className="logo-dimensione-row">
                      <span>Dimensione logo (px)</span>
                      <input type="number" min="20" max="400" placeholder="auto"
                        value={formLogoChiesa.dimensione ?? ''}
                        onChange={e => setFormLogoChiesa(p => ({ ...p, dimensione: e.target.value ? Number(e.target.value) : null }))} />
                    </div>
                    <div className="logo-dimensione-row">
                      <span>Dimensione testo (px)</span>
                      <input type="number" min="8" max="72" placeholder="auto"
                        value={formLogoChiesa.dimensione_nome ?? ''}
                        onChange={e => setFormLogoChiesa(p => ({ ...p, dimensione_nome: e.target.value ? Number(e.target.value) : null }))} />
                    </div>
                    {formLogoChiesa.errore && <p className="modal-errore">{formLogoChiesa.errore}</p>}
                    <div className="modal-bottoni">
                      <button className="modal-btn-annulla" onClick={() => { setMostraModificaChiesa(false); setPreviewChiesa(null) }}>Annulla</button>
                      <button className="modal-btn-accedi" onClick={() => salvaLogo('chiesa')} disabled={formLogoChiesa.caricamento}>{formLogoChiesa.caricamento ? 'Salvataggio…' : 'Salva'}</button>
                    </div>
                  </>
                )}
              </div>

              <hr className="area-personale-separatore" />

              {/* Logo diocesi */}
              <div className="loghi-sezione">
                <p className="loghi-sezione-titolo">Logo diocesi</p>
                {!mostraModificaDiocesi && (
                  <>
                    <div className="logo-preview-area" style={{ position: 'relative' }}>
                      {logoDiocesi?.percorso
                        ? <img src={logoDiocesi.percorso} alt="Logo diocesi" style={logoDiocesi.dimensione ? { width: logoDiocesi.dimensione + 'px', maxWidth: 'none', maxHeight: 'none' } : undefined} className="logo-preview-img" />
                        : <span className="logo-preview-vuoto">Nessun logo</span>}
                      {logoDiocesi?.nome && <span className="logo-preview-nome" style={logoDiocesi.dimensione_nome ? { fontSize: logoDiocesi.dimensione_nome + 'px' } : undefined}>{logoDiocesi.nome}</span>}
                      {logoDiocesi && (
                        <button className="logo-elimina-btn" title="Rimuovi logo" onClick={() => rimuoviLogo('diocesi')}>✕</button>
                      )}
                    </div>
                    <button className="modal-btn-accedi" style={{ width: '100%' }} onClick={() => setMostraModificaDiocesi(true)}>Modifica</button>
                  </>
                )}
                {mostraModificaDiocesi && (
                  <>
                    <div className="logo-edit-area">
                      <label className="logo-edit-immagine" title="Clicca per cambiare il logo">
                        {previewDiocesi || logoDiocesi?.percorso
                          ? <img src={previewDiocesi ?? logoDiocesi!.percorso} alt="Logo" />
                          : <span className="logo-edit-immagine-vuoto">Clicca per<br />aggiungere logo</span>}
                        <input type="file" accept=".png,.jpg,.jpeg,.svg,image/svg+xml" style={{ display: 'none' }}
                          onChange={e => {
                            const f = e.target.files?.[0] ?? null
                            setFormLogoDiocesi(p => ({ ...p, file: f }))
                            if (f) { if (previewDiocesi) URL.revokeObjectURL(previewDiocesi); setPreviewDiocesi(URL.createObjectURL(f)) }
                          }}
                        />
                      </label>
                      <textarea className="logo-edit-nome" placeholder="Nome (opzionale, vai a capo con Invio)"
                        value={formLogoDiocesi.nome} onChange={e => setFormLogoDiocesi(p => ({ ...p, nome: e.target.value }))} />
                    </div>
                    <div className="logo-dimensione-row">
                      <span>Dimensione logo (px)</span>
                      <input type="number" min="20" max="400" placeholder="auto"
                        value={formLogoDiocesi.dimensione ?? ''}
                        onChange={e => setFormLogoDiocesi(p => ({ ...p, dimensione: e.target.value ? Number(e.target.value) : null }))} />
                    </div>
                    <div className="logo-dimensione-row">
                      <span>Dimensione testo (px)</span>
                      <input type="number" min="8" max="72" placeholder="auto"
                        value={formLogoDiocesi.dimensione_nome ?? ''}
                        onChange={e => setFormLogoDiocesi(p => ({ ...p, dimensione_nome: e.target.value ? Number(e.target.value) : null }))} />
                    </div>
                    {formLogoDiocesi.errore && <p className="modal-errore">{formLogoDiocesi.errore}</p>}
                    <div className="modal-bottoni">
                      <button className="modal-btn-annulla" onClick={() => { setMostraModificaDiocesi(false); setPreviewDiocesi(null) }}>Annulla</button>
                      <button className="modal-btn-accedi" onClick={() => salvaLogo('diocesi')} disabled={formLogoDiocesi.caricamento}>{formLogoDiocesi.caricamento ? 'Salvataggio…' : 'Salva'}</button>
                    </div>
                  </>
                )}
              </div>

              <hr className="area-personale-separatore" />

              {/* Favicon */}
              <div className="loghi-sezione">
                <p className="loghi-sezione-titolo">Favicon (icona browser)</p>
                {!mostraModificaFavicon && (
                  <>
                    <div className="logo-preview-area" style={{ position: 'relative' }}>
                      {logoFavicon?.percorso
                        ? <img src={logoFavicon.percorso} alt="Favicon" className="logo-preview-img" style={{ maxWidth: '48px', maxHeight: '48px' }} />
                        : <span className="logo-preview-vuoto">Usa logo chiesa come fallback</span>}
                      {logoFavicon && (
                        <button className="logo-elimina-btn" title="Rimuovi favicon" onClick={() => rimuoviLogo('favicon')}>✕</button>
                      )}
                    </div>
                    <button className="modal-btn-accedi" style={{ width: '100%' }} onClick={() => setMostraModificaFavicon(true)}>Modifica</button>
                  </>
                )}
                {mostraModificaFavicon && (
                  <>
                    <div className="logo-edit-area">
                      <label className="logo-edit-immagine" title="Clicca per cambiare la favicon">
                        {previewFavicon || logoFavicon?.percorso
                          ? <img src={previewFavicon ?? logoFavicon!.percorso} alt="Favicon" style={{ maxWidth: '48px', maxHeight: '48px' }} />
                          : <span className="logo-edit-immagine-vuoto">Clicca per<br />aggiungere</span>}
                        <input type="file" accept=".png,.jpg,.jpeg,.svg,.ico,image/svg+xml,image/x-icon" style={{ display: 'none' }}
                          onChange={e => {
                            const f = e.target.files?.[0] ?? null
                            setFormLogoFavicon(p => ({ ...p, file: f }))
                            if (f) { if (previewFavicon) URL.revokeObjectURL(previewFavicon); setPreviewFavicon(URL.createObjectURL(f)) }
                          }}
                        />
                      </label>
                    </div>
                    <p className="area-personale-suggerimento">Se lasci vuoto, viene usato il logo della chiesa. Formati consigliati: PNG, SVG, ICO.</p>
                    {formLogoFavicon.errore && <p className="modal-errore">{formLogoFavicon.errore}</p>}
                    <div className="modal-bottoni">
                      <button className="modal-btn-annulla" onClick={() => { setMostraModificaFavicon(false); setPreviewFavicon(null) }}>Annulla</button>
                      <button className="modal-btn-accedi" onClick={() => salvaLogo('favicon')} disabled={formLogoFavicon.caricamento}>{formLogoFavicon.caricamento ? 'Salvataggio…' : 'Salva'}</button>
                    </div>
                  </>
                )}
              </div>

            </div>
          )}

          {/* Vista planimetria */}
          {vista === 'planimetria' && (
            <div className="area-personale-form">
              {!mostraModificaPlanimetria ? (
                <div className="loghi-sezione">
                  <div className="logo-preview-area" style={{ position: 'relative' }}>
                    {info?.planimetria_path
                      ? <img src={info.planimetria_path} alt="Planimetria" className="logo-preview-img" style={{ maxWidth: '100%', maxHeight: '200px', objectFit: 'contain' }} />
                      : <span className="logo-preview-vuoto">Nessuna planimetria</span>}
                    {info?.planimetria_path && (
                      <button className="logo-elimina-btn" title="Rimuovi planimetria" onClick={rimuoviPlanimetria}>✕</button>
                    )}
                  </div>
                  {info?.planimetria_path && (
                    <a
                      href={info.planimetria_path}
                      download="planimetria.svg"
                      className="modal-btn-annulla"
                      style={{ display: 'block', textAlign: 'center', textDecoration: 'none', marginBottom: '0.5rem' }}
                    >
                      Scarica SVG corrente
                    </a>
                  )}
                  <button className="modal-btn-accedi" style={{ width: '100%' }} onClick={() => setMostraModificaPlanimetria(true)}>
                    {info?.planimetria_path ? 'Modifica' : 'Carica planimetria'}
                  </button>
                </div>
              ) : (
                <div className="loghi-sezione">
                  <label className="logo-edit-immagine" title="Clicca per selezionare SVG" style={{ width: '100%', minHeight: '120px' }}>
                    {previewPlanimetria || info?.planimetria_path
                      ? <img src={previewPlanimetria ?? info!.planimetria_path!} alt="Planimetria" style={{ maxWidth: '100%', maxHeight: '150px', objectFit: 'contain' }} />
                      : <span className="logo-edit-immagine-vuoto">Clicca per<br />caricare SVG</span>}
                    <input
                      type="file"
                      accept=".svg,image/svg+xml"
                      style={{ display: 'none' }}
                      onChange={e => {
                        const f = e.target.files?.[0] ?? null
                        setFilePlanimetria(f)
                        if (f) { if (previewPlanimetria) URL.revokeObjectURL(previewPlanimetria); setPreviewPlanimetria(URL.createObjectURL(f)) }
                      }}
                    />
                  </label>
                  <div className="logo-dimensione-row">
                    <span>Larghezza massima (px)</span>
                    <input
                      type="number" min="100" max="1200" placeholder="auto (100%)"
                      value={formPlanimetriaDimensione ?? ''}
                      onChange={e => setFormPlanimetriaDimensione(e.target.value ? Number(e.target.value) : null)}
                    />
                  </div>
                  <div className="logo-dimensione-row">
                    <span>Orientamento</span>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        className={!formPlanimetriaOrizzontale ? 'modal-btn-accedi' : 'modal-btn-annulla'}
                        style={{ flex: 1, fontSize: '0.8rem', padding: '0.35rem 0.5rem' }}
                        onClick={() => setFormPlanimetriaOrizzontale(false)}
                        type="button"
                      >Verticale</button>
                      <button
                        className={formPlanimetriaOrizzontale ? 'modal-btn-accedi' : 'modal-btn-annulla'}
                        style={{ flex: 1, fontSize: '0.8rem', padding: '0.35rem 0.5rem' }}
                        onClick={() => setFormPlanimetriaOrizzontale(true)}
                        type="button"
                      >Orizzontale</button>
                    </div>
                  </div>
                  <p className="area-personale-suggerimento">
                    Puoi creare la planimetria su{' '}
                    <a href="https://app.diagrams.net/" target="_blank" rel="noopener noreferrer">app.diagrams.net</a>
                    {info?.planimetria_path && (
                      <> — scarica quella attuale: <a href={info.planimetria_path} download="planimetria.svg">planimetria.svg</a></>
                    )}
                  </p>
                  {errorePlanimetria && <p className="modal-errore">{errorePlanimetria}</p>}
                  <div className="modal-bottoni">
                    <button className="modal-btn-annulla" onClick={() => {
                      setMostraModificaPlanimetria(false)
                      if (previewPlanimetria) { URL.revokeObjectURL(previewPlanimetria); setPreviewPlanimetria(null) }
                    }}>Annulla</button>
                    <button className="modal-btn-accedi" onClick={salvaPlanimetria} disabled={caricamentoPlanimetria}>
                      {caricamentoPlanimetria ? 'Salvataggio…' : 'Salva'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Modal conferma logout */}
      {mostraConfermaLogout && (
        <div className="modal-overlay" onClick={() => setMostraConfermaLogout(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h2 className="modal-titolo">Conferma logout</h2>
            <p style={{ textAlign: 'center', color: '#5a4a3a', margin: '0.5rem 0 1.2rem' }}>
              Sei sicuro di voler uscire dalla modalità amministratore?
            </p>
            <div className="modal-bottoni">
              <button className="modal-btn-annulla" onClick={() => setMostraConfermaLogout(false)}>Annulla</button>
              <button className="modal-btn-logout" onClick={() => { onLogout(); onChiudi() }}>Logout</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default AreaPersonale
