import { useState, useEffect } from 'react'
import "../style/Footer.css"
import { fetchInfoChiesa, fetchOrariApertura, fetchAdminInfo, cambiaUsername, cambiaEmail, cambiaPassword, modificaInfoChiesa, modificaOrariApertura, uploadLogo } from '../api'
import type { InfoChiesa, OrarioApertura } from '../api'
import { useAdmin } from '../AdminContext'
import CampoPassword from './CampoPassword'

const ORDINE_GIORNI: Record<string, number> = {
  'Lunedì': 0, 'Martedì': 1, 'Mercoledì': 2, 'Giovedì': 3,
  'Venerdì': 4, 'Sabato': 5, 'Domenica': 6
}
function ordinaGiorni(orari: OrarioApertura[]): OrarioApertura[] {
  return [...orari].sort((a, b) => (ORDINE_GIORNI[a.giorno] ?? 99) - (ORDINE_GIORNI[b.giorno] ?? 99))
}

//* ----------------------------------------------------------------------------------------------------
//* Componente Footer
function Footer() {
  const { isAdmin, onApriAdmin, onLogout, logoChiesa, logoDiocesi, setLogoChiesa, setLogoDiocesi } = useAdmin()
  const [info, setInfo] = useState<InfoChiesa | null>(null)
  const [orari, setOrari] = useState<OrarioApertura[]>([])

  // State per la vista corrente del modal: principale | username | email | password | chiesa | orari | loghi
  type Vista = 'principale' | 'username' | 'email' | 'password' | 'chiesa' | 'orari' | 'loghi'
  const [mostraAreaPersonale, setMostraAreaPersonale] = useState(false)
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
  const [mostraModificaChiesa, setMostraModificaChiesa] = useState(false)
  const [mostraModificaDiocesi, setMostraModificaDiocesi] = useState(false)
  const [previewChiesa, setPreviewChiesa] = useState<string | null>(null)
  const [previewDiocesi, setPreviewDiocesi] = useState<string | null>(null)

  // State per il form modifica orari apertura
  const [formOrari, setFormOrari] = useState<OrarioApertura[]>([])
  const [erroreOrari, setErroreOrari] = useState('')
  const [successoOrari, setSuccessoOrari] = useState(false)
  const [caricamentoOrari, setCaricamentoOrari] = useState(false)

  // State per il form modifica info chiesa
  const [formNome, setFormNome] = useState('')
  const [formIndirizzo, setFormIndirizzo] = useState('')
  const [formTelefono, setFormTelefono] = useState('')
  const [formAnno, setFormAnno] = useState('')
  const [formStile, setFormStile] = useState('')
  const [formProvincia, setFormProvincia] = useState('')
  const [erroreChiesa, setErroreChiesa] = useState('')
  const [successoChiesa, setSuccessoChiesa] = useState(false)
  const [caricamentoChiesa, setCaricamentoChiesa] = useState(false)

  // Effect per fetch del footer
  useEffect(() => {
    fetchInfoChiesa().then(setInfo)
    fetchOrariApertura().then(o => setOrari(ordinaGiorni(o)))
  }, [])

  //* ----------------------------------------------------------------------------------------------------
  //* Funzioni area personale
  // Funzione per aprire l'area peronale dal footer
  function apriAreaPersonale() {
    setVista('principale')
    setMostraAreaPersonale(true)
    fetchAdminInfo().then(dati => {
      setAdminUsername(dati.username)
      setAdminEmail(dati.email)
    })
  }

  // Funzione per aprire la vista (principale, username, email, password o chiesa)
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
      setMostraModificaChiesa(false)
      setMostraModificaDiocesi(false)
      setPreviewChiesa(null)
      setPreviewDiocesi(null)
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
    }
    setVista(v)
  }

  // Funzione per salvare gli orari di apertura
  async function salvaOrari() {
    setCaricamentoOrari(true)
    setErroreOrari('')
    try {
      const aggiornati = await modificaOrariApertura(formOrari.map(({ id, ore }) => ({ id, ore })))
      setOrari(ordinaGiorni(aggiornati))
      setSuccessoOrari(true)
    } catch {
      setErroreOrari('Errore di connessione, riprova.')
    } finally {
      setCaricamentoOrari(false)
    }
  }

  // Funzione per salvare il logo (chiesa o diocesi)
  async function salvaLogo(tipo: 'chiesa' | 'diocesi') {
    const form = tipo === 'chiesa' ? formLogoChiesa : formLogoDiocesi
    const setForm = tipo === 'chiesa' ? setFormLogoChiesa : setFormLogoDiocesi
    setForm(p => ({ ...p, caricamento: true, errore: '' }))
    try {
      const aggiornato = await uploadLogo(tipo, form.file, form.nome, form.dimensione, form.dimensione_nome)
      if (tipo === 'chiesa') { setLogoChiesa(aggiornato); setMostraModificaChiesa(false) }
      else { setLogoDiocesi(aggiornato); setMostraModificaDiocesi(false) }
      setForm(p => ({ ...p, successo: false, caricamento: false }))
    } catch {
      setForm(p => ({ ...p, errore: 'Errore di connessione, riprova.', caricamento: false }))
    }
  }

  // Funzione per salvare le modifiche alle info della chiesa nel footer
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
      })
      setInfo(aggiornata)
      setSuccessoChiesa(true)
    } catch {
      setErroreChiesa('Errore di connessione, riprova.')
    } finally {
      setCaricamentoChiesa(false)
    }
  }

  // Funzione per salvare le modifiche (cambio username, email o password)
  async function salva() {
    setErrore('')
    setCaricamento(true)

    let esito: string

    // In base alla vista, modifico lo state react corrispondente 
    if (vista === 'username') {
      if (!formCampo.trim()) {
        setErrore('Inserisci il nuovo username.');
        setCaricamento(false);
        return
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
      esito = await cambiaPassword(formPassword, formNuovaPassword, formConfermaPassword)
    }

    setCaricamento(false)

    // Ritorno l'esito di successo o errore
    if (esito === 'ok') {
      setSuccesso(true)
    }
    else if (esito === 'password_errata') {
      setErrore(vista === 'password' ? 'Password attuale errata.' : 'Password errata.')
    }
    else if (esito === 'non_coincidono') {
      setErrore('Le due password non coincidono.')
    }
    else {
      setErrore('Errore di connessione, riprova.')
    }
  }

  //* ----------------------------------------------------------------------------------------------------
  //* Render
  return (
    <footer className="footer">
      <div className="footer-contenuto">

        {/* Colonna info chiesa + logo diocesi */}
        <div className="footer-colonna footer-colonna-sinistra">
          <h3 className="footer-titolo">{info?.nome ?? ''}</h3>
          <p className="footer-riga">📍 {info?.indirizzo}</p>
          <p className="footer-riga">📞 {info?.telefono}</p>
          <p className="footer-riga">🗓 Inaugurata nel {info?.anno_inaugurazione}</p>
          <p className="footer-riga">📐 Stile architettonico {info?.stile?.toLowerCase()}</p>
          <p className="footer-riga">🏛 Provincia di {info?.provincia}</p>
          <div className="footer-diocesi-area">
            <img
              src={logoDiocesi?.percorso ?? '/img/logoVentimiglia.svg'}
              alt={logoDiocesi?.nome || 'Logo diocesi'}
              className="footer-diocesi-logo"
              style={logoDiocesi?.dimensione ? { width: logoDiocesi.dimensione + 'px', maxWidth: 'none' } : undefined}
              onError={e => (e.currentTarget.style.display = 'none')}
            />
            {logoDiocesi?.nome && (
              <span className="footer-diocesi-nome" style={logoDiocesi.dimensione_nome ? { fontSize: logoDiocesi.dimensione_nome + 'px' } : undefined}>
                {logoDiocesi.nome}
              </span>
            )}
          </div>
        </div>

        {/* Colonna orari */}
        <div className="footer-colonna">
          <h3 className="footer-titolo">Orari di apertura</h3>
          <table className="footer-orari-tabella">
            <tbody>
              {orari.map(({ giorno, ore }) => (
                <tr key={giorno}>
                  <td className="footer-giorno">{giorno}</td>
                  <td className="footer-ore">{ore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* Copyright + credits */}
      <p className="footer-copyright">© {new Date().getFullYear()} Santuario della Madonna Miracolosa – Taggia</p>
      <p className="footer-credits-bottom">Developed by Alessandro Novaria</p>

      {/* Bottone accesso admin o area personale */}
      {isAdmin ? (
        <button className="footer-admin-link" onClick={apriAreaPersonale}>Area personale</button>
      ) : (
        <button className="footer-admin-link" onClick={onApriAdmin}>Accesso amministratori</button>
      )}

      {/* Modal area personale */}
      {mostraAreaPersonale && (
        <div className="modal-overlay" onClick={() => setMostraAreaPersonale(false)}>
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
                </div>

                <hr className="area-personale-separatore" />
                <button
                  className="area-personale-logout"
                  onClick={() => { setMostraAreaPersonale(false); setMostraConfermaLogout(true) }}
                >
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
                    <CampoPassword value={formConfermaPassword} onChange={setFormConfermaPassword} placeholder="Conferma nuova password" />

                    <p className="area-personale-suggerimento">Suggerimento: usa almeno 8 caratteri, con lettere, numeri e simboli.</p>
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
                {successoChiesa ? (
                  <p className="area-personale-successo">Informazioni aggiornate.</p>
                ) : (
                  <>
                    <input className="modal-campo" type="text" placeholder="Nome chiesa" value={formNome} onChange={e => setFormNome(e.target.value)} />
                    <input className="modal-campo" type="text" placeholder="Indirizzo" value={formIndirizzo} onChange={e => setFormIndirizzo(e.target.value)} />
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
                      <button className="modal-btn-accedi" onClick={salvaOrari} disabled={caricamentoOrari}>
                        {caricamentoOrari ? 'Salvataggio…' : 'Salva'}
                      </button>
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

                  {/* Preview mode */}
                  {!mostraModificaChiesa && (
                    <>
                      <div className="logo-preview-area">
                        {logoChiesa?.percorso
                          ? <img src={logoChiesa.percorso} alt="Logo chiesa" style={logoChiesa.dimensione ? { width: logoChiesa.dimensione + 'px', maxWidth: 'none', maxHeight: 'none' } : undefined} className="logo-preview-img" />
                          : <span className="logo-preview-vuoto">Nessun logo</span>}
                        {logoChiesa?.nome && <span className="logo-preview-nome" style={logoChiesa.dimensione_nome ? { fontSize: logoChiesa.dimensione_nome + 'px' } : undefined}>{logoChiesa.nome}</span>}
                      </div>
                      <button className="modal-btn-accedi" style={{ width: '100%' }} onClick={() => setMostraModificaChiesa(true)}>Modifica</button>
                    </>
                  )}

                  {/* Edit mode */}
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
                        <textarea
                          className="logo-edit-nome"
                          placeholder="Nome (opzionale, vai a capo con Invio)"
                          value={formLogoChiesa.nome}
                          onChange={e => setFormLogoChiesa(p => ({ ...p, nome: e.target.value }))}
                        />
                      </div>
                      <div className="logo-dimensione-row">
                        <span>Dimensione logo (px)</span>
                        <input type="number" min="20" max="400" placeholder="auto"
                          value={formLogoChiesa.dimensione ?? ''}
                          onChange={e => setFormLogoChiesa(p => ({ ...p, dimensione: e.target.value ? Number(e.target.value) : null }))}
                        />
                      </div>
                      <div className="logo-dimensione-row">
                        <span>Dimensione testo (px)</span>
                        <input type="number" min="8" max="72" placeholder="auto"
                          value={formLogoChiesa.dimensione_nome ?? ''}
                          onChange={e => setFormLogoChiesa(p => ({ ...p, dimensione_nome: e.target.value ? Number(e.target.value) : null }))}
                        />
                      </div>
                      {formLogoChiesa.errore && <p className="modal-errore">{formLogoChiesa.errore}</p>}
                      <div className="modal-bottoni">
                        <button className="modal-btn-annulla" onClick={() => { setMostraModificaChiesa(false); setPreviewChiesa(null) }}>Annulla</button>
                        <button className="modal-btn-accedi" onClick={() => salvaLogo('chiesa')} disabled={formLogoChiesa.caricamento}>
                          {formLogoChiesa.caricamento ? 'Salvataggio…' : 'Salva'}
                        </button>
                      </div>
                    </>
                  )}
                </div>

                <hr className="area-personale-separatore" />

                {/* Logo diocesi */}
                <div className="loghi-sezione">
                  <p className="loghi-sezione-titolo">Logo diocesi</p>

                  {/* Preview mode */}
                  {!mostraModificaDiocesi && (
                    <>
                      <div className="logo-preview-area">
                        {(logoDiocesi?.percorso || true)
                          ? <img src={logoDiocesi?.percorso ?? '/img/logoVentimiglia.svg'} alt="Logo diocesi" style={logoDiocesi?.dimensione ? { width: logoDiocesi.dimensione + 'px', maxWidth: 'none', maxHeight: 'none' } : undefined} className="logo-preview-img" onError={e => (e.currentTarget.style.display = 'none')} />
                          : <span className="logo-preview-vuoto">Nessun logo</span>}
                        {logoDiocesi?.nome && <span className="logo-preview-nome" style={logoDiocesi.dimensione_nome ? { fontSize: logoDiocesi.dimensione_nome + 'px' } : undefined}>{logoDiocesi.nome}</span>}
                      </div>
                      <button className="modal-btn-accedi" style={{ width: '100%' }} onClick={() => setMostraModificaDiocesi(true)}>Modifica</button>
                    </>
                  )}

                  {/* Edit mode */}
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
                        <textarea
                          className="logo-edit-nome"
                          placeholder="Nome (opzionale, vai a capo con Invio)"
                          value={formLogoDiocesi.nome}
                          onChange={e => setFormLogoDiocesi(p => ({ ...p, nome: e.target.value }))}
                        />
                      </div>
                      <div className="logo-dimensione-row">
                        <span>Dimensione logo (px)</span>
                        <input type="number" min="20" max="400" placeholder="auto"
                          value={formLogoDiocesi.dimensione ?? ''}
                          onChange={e => setFormLogoDiocesi(p => ({ ...p, dimensione: e.target.value ? Number(e.target.value) : null }))}
                        />
                      </div>
                      <div className="logo-dimensione-row">
                        <span>Dimensione testo (px)</span>
                        <input type="number" min="8" max="72" placeholder="auto"
                          value={formLogoDiocesi.dimensione_nome ?? ''}
                          onChange={e => setFormLogoDiocesi(p => ({ ...p, dimensione_nome: e.target.value ? Number(e.target.value) : null }))}
                        />
                      </div>
                      {formLogoDiocesi.errore && <p className="modal-errore">{formLogoDiocesi.errore}</p>}
                      <div className="modal-bottoni">
                        <button className="modal-btn-annulla" onClick={() => { setMostraModificaDiocesi(false); setPreviewDiocesi(null) }}>Annulla</button>
                        <button className="modal-btn-accedi" onClick={() => salvaLogo('diocesi')} disabled={formLogoDiocesi.caricamento}>
                          {formLogoDiocesi.caricamento ? 'Salvataggio…' : 'Salva'}
                        </button>
                      </div>
                    </>
                  )}
                </div>

              </div>
            )}

          </div>
        </div>
      )}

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
              <button className="modal-btn-logout" onClick={() => { onLogout(); setMostraConfermaLogout(false) }}>Logout</button>
            </div>
          </div>
        </div>
      )}
    </footer>
  )
}

export default Footer