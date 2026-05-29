export interface RequisitPassword {
  lunghezza: boolean
  maiuscola: boolean
  numero: boolean
  simbolo: boolean
}

export function analizzaPassword(password: string): RequisitPassword {
  return {
    lunghezza: password.length >= 8,
    maiuscola: /[A-Z]/.test(password),
    numero: /[0-9]/.test(password),
    simbolo: /[!@#$%^&*()\-_=+[\]{}|;:,.<>?/\\~`'"^]/.test(password),
  }
}

export function passwordValida(password: string): boolean {
  const r = analizzaPassword(password)
  return r.lunghezza && r.maiuscola && r.numero && r.simbolo
}
