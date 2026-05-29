import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { confermaResetPassword, verificaTokenReset } from '../api'
import CampoPassword from '../components/CampoPassword'
import RequisitPassword from '../components/RequisitPassword'
import '../style/App.css'
import { passwordValida } from '../utils/password'

//* ----------------------------------------------------------------------------------------------------
//* Componente ResetPassword
function ResetPassword() {
  // Estrae il token dai parametri della query string e imposta lo stato iniziale
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const token = params.get('token') ?? ''

  // State per gestire il token, campi password e stato del form
  const [statoToken, setStatoToken] = useState<'verifica' | 'valido' | 'token_non_valido' | 'scaduto' | 'errore'>('verifica')
  const [nuovaPassword, setNuovaPassword] = useState('')
  const [conferma, setConferma] = useState('')
  const [statoForm, setStatoForm] = useState<'idle' | 'caricamento' | 'ok' | 'non_coincidono' | 'password_debole' | 'token_non_valido' | 'scaduto' | 'errore'>('idle')

  // Verifico il token al montaggio del componente
  useEffect(() => {
    if (!token) {
      setStatoToken('token_non_valido');
      return
    }

    verificaTokenReset(token).then(esito => setStatoToken(esito === 'valido' ? 'valido' : esito))
  }, [token])

  // Gestisce la logica di invio del form
  async function handleSubmit() {
    if (nuovaPassword !== conferma) {
      setStatoForm('non_coincidono');
      return
    }

    if (!passwordValida(nuovaPassword)) {
      setStatoForm('password_debole');
      return
    }

    setStatoForm('caricamento')
    const esito = await confermaResetPassword(token, nuovaPassword)
    setStatoForm(esito)
  }

  const centrato = { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f2ed' }
  const messaggioStyle = { padding: '4rem 2rem', textAlign: 'center' as const, fontFamily: 'serif', color: '#5a4a3a' }

  //* ----------------------------------------------------------------------------------------------
  //* Controlli per visualizzare messaggi o form in base allo stato del token e del form

  // Se il token è in fase di verifica, mostra un messaggio di caricamento
  if (statoToken === 'verifica') return (
    <div style={centrato}>
      <p style={{ color: '#7a6a5a', fontFamily: 'serif' }}>Verifica in corso…</p>
    </div>
  )

  // Se il token non è valido, mostra un messaggio di errore e un pulsante per tornare alla home
  if (statoToken === 'token_non_valido') return (
    <div style={messaggioStyle}>
      <p style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Link non valido o già utilizzato.</p>
      <button className="modal-btn-annulla" onClick={() => navigate('/')}>Torna alla home</button>
    </div>
  )

  // Se il token è scaduto, mostra un messaggio di errore e un pulsante per tornare alla home
  if (statoToken === 'scaduto') return (
    <div style={messaggioStyle}>
      <p style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Il link è scaduto. Richiedi un nuovo recupero dalla pagina di login.</p>
      <button className="modal-btn-annulla" onClick={() => navigate('/')}>Torna alla home</button>
    </div>
  )

  if (statoForm === 'ok') return (
    <div style={messaggioStyle}>
      <p style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Password aggiornata con successo.</p>
      <button className="modal-btn-accedi" onClick={() => navigate('/')}>Torna alla home</button>
    </div>
  )

  //* ----------------------------------------------------------------------------------------------
  //* Render
  return (
    <div style={centrato}>
      <div className="modal-box">
        <h2 className="modal-titolo">Nuova password</h2>

        {/* Campi insermimento password */}
        <CampoPassword
          value={nuovaPassword}
          onChange={setNuovaPassword}
          placeholder="Nuova password"
        />
        <RequisitPassword password={nuovaPassword} />
        <CampoPassword
          value={conferma}
          onChange={setConferma}
          placeholder="Conferma password"
          onKeyDown={e => { if (e.key === 'Enter') handleSubmit() }}
        />

        {/* Messaggi di errore in base allo stato del form */}
        {statoForm === 'non_coincidono' && <p className="modal-errore">Le password non coincidono</p>}
        {statoForm === 'password_debole' && <p className="modal-errore">La password non soddisfa i requisiti</p>}
        {statoForm === 'token_non_valido' && <p className="modal-errore">Link non valido o già utilizzato</p>}
        {statoForm === 'scaduto' && <p className="modal-errore">Il link è scaduto. Richiedi un nuovo recupero.</p>}
        {statoForm === 'errore' && <p className="modal-errore">Errore di connessione, riprova</p>}

        {/* Bottoni salva/annulla */}
        <div className="modal-bottoni">
          <button className="modal-btn-annulla" onClick={() => navigate('/')}>Annulla</button>
          <button className="modal-btn-accedi" onClick={handleSubmit} disabled={statoForm === 'caricamento'}>
            {statoForm === 'caricamento' ? 'Salvataggio…' : 'Salva'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ResetPassword
