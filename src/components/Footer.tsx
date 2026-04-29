import { useState, useEffect } from 'react'
import "../style/Footer.css"
import { fetchInfoChiesa, fetchOrariApertura, fetchAdminInfo, cambiaUsername, cambiaEmail, cambiaPassword, modificaInfoChiesa, modificaOrariApertura, uploadLogo } from '../api'
import type { InfoChiesa, OrarioApertura } from '../api'
import { useAdmin } from '../AdminContext'
import CampoPassword from './CampoPassword'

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
  type StatoFormLogo = { file: File | null; nome: string; errore: string; successo: boolean; caricamento: boolean }
  const logoVuoto: StatoFormLogo = { file: null, nome: '', errore: '', successo: false, caricamento: false }
  const [formLogoChiesa, setFormLogoChiesa] = useState<StatoFormLogo>(logoVuoto)
  const [formLogoDiocesi, setFormLogoDiocesi] = useState<StatoFormLogo>(logoVuoto)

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
    fetchOrariApertura().then(setOrari)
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
      setFormLogoChiesa({ file: null, nome: logoChiesa?.nome ?? '', errore: '', successo: false, caricamento: false })
      setFormLogoDiocesi({ file: null, nome: logoDiocesi?.nome ?? '', errore: '', successo: false, caricamento: false })
    }
    if (v === 'orari') {
      setFormOrari(orari.map(o => ({ ...o })))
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
      setOrari(aggiornati)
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
    if (!form.file && !form.nome.trim()) { setForm(p => ({ ...p, errore: 'Seleziona un file o inserisci un nome.' })); return }
    setForm(p => ({ ...p, caricamento: true, errore: '' }))
    try {
      const aggiornato = await uploadLogo(tipo, form.file, form.nome.trim())
      if (tipo === 'chiesa') setLogoChiesa(aggiornato)
      else setLogoDiocesi(aggiornato)
      setForm(p => ({ ...p, successo: true, caricamento: false }))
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

        {/* Colonna info chiesa */}
        <div className="footer-colonna">
          <h3 className="footer-titolo">{info?.nome ?? ''}</h3>
          <p className="footer-riga">📍 {info?.indirizzo}</p>
          <p className="footer-riga">📞 {info?.telefono}</p>
          <p className="footer-riga">🗓 Inaugurata nel {info?.anno_inaugurazione}</p>
          <p className="footer-riga">📐 Stile architettonico {info?.stile?.toLowerCase()}</p>
          <p className="footer-riga">🏛 Provincia di {info?.provincia}</p>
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

        {/* Colonna diocesi e credits */}
        <div className="footer-colonna footer-colonna-destra">
          <img
            src={logoDiocesi?.percorso ?? '/img/logoVentimiglia.svg'}
            alt={logoDiocesi?.nome || 'Logo diocesi'}
            className="footer-diocesi-logo"
            onError={e => (e.currentTarget.style.display = 'none')}
          />
          {logoDiocesi?.nome && <div className="footer-diocesi-nome">{logoDiocesi.nome}</div>}
          <div className="footer-credits">
            Sviluppato da Alessandro Novaria · Università degli Studi di Verona
          </div>
        </div>

      </div>

      {/* Copyright */}
      <p className="footer-copyright">© {new Date().getFullYear()} Santuario della Madonna Miracolosa – Taggia</p>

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
                  {formLogoChiesa.successo ? (
                    <p className="area-personale-successo">Logo aggiornato.</p>
                  ) : (
                    <>
                      <label className="logo-upload-label">
                        {formLogoChiesa.file ? formLogoChiesa.file.name : 'Scegli un file (png, jpg, svg)'}
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.svg,image/svg+xml"
                          style={{ display: 'none' }}
                          onChange={e => setFormLogoChiesa(p => ({ ...p, file: e.target.files?.[0] ?? null }))}
                        />
                      </label>
                      <input
                        className="modal-campo"
                        type="text"
                        placeholder="Nome accanto al logo (opzionale)"
                        value={formLogoChiesa.nome}
                        onChange={e => setFormLogoChiesa(p => ({ ...p, nome: e.target.value }))}
                      />
                      {formLogoChiesa.errore && <p className="modal-errore">{formLogoChiesa.errore}</p>}
                      <div className="modal-bottoni">
                        <button className="modal-btn-annulla" onClick={() => apriVista('principale')}>Annulla</button>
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
                  {formLogoDiocesi.successo ? (
                    <p className="area-personale-successo">Logo aggiornato.</p>
                  ) : (
                    <>
                      <label className="logo-upload-label">
                        {formLogoDiocesi.file ? formLogoDiocesi.file.name : 'Scegli un file (png, jpg, svg)'}
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.svg,image/svg+xml"
                          style={{ display: 'none' }}
                          onChange={e => setFormLogoDiocesi(p => ({ ...p, file: e.target.files?.[0] ?? null }))}
                        />
                      </label>
                      <input
                        className="modal-campo"
                        type="text"
                        placeholder="Nome accanto al logo (opzionale)"
                        value={formLogoDiocesi.nome}
                        onChange={e => setFormLogoDiocesi(p => ({ ...p, nome: e.target.value }))}
                      />
                      {formLogoDiocesi.errore && <p className="modal-errore">{formLogoDiocesi.errore}</p>}
                      <div className="modal-bottoni">
                        <button className="modal-btn-annulla" onClick={() => apriVista('principale')}>Annulla</button>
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