import { analizzaPassword } from '../utils/password'

interface Props { password: string }

export default function RequisitPassword({ password }: Props) {
  if (!password) return null
  const r = analizzaPassword(password)
  const voci = [
    { ok: r.lunghezza, testo: 'Almeno 8 caratteri' },
    { ok: r.maiuscola, testo: 'Almeno una lettera maiuscola' },
    { ok: r.numero, testo: 'Almeno un numero' },
    { ok: r.simbolo, testo: 'Almeno un simbolo (!@#$...)' },
  ]
  return (
    <div className="requisit-password">
      {voci.map((v, i) => (
        <p key={i} className={`requisit-password-voce${v.ok ? ' ok' : ''}`}>
          {v.ok ? '✓' : '✗'} {v.testo}
        </p>
      ))}
    </div>
  )
}
