import { useState } from 'react'
import type { Opera, OperaInput } from '../api'
import { creaOpera, modificaOpera } from '../api'

interface Props {
  opera: Opera | null  // null = nuova opera, non-null = modifica
  onChiudi: () => void
  onSalva: (opera: Opera) => void
}

type InfoRow = { nome: string; valore: string }

function FormOpera({ opera, onChiudi, onSalva }: Props) {
  const [titolo, setTitolo] = useState(opera?.titolo ?? '')
  const [sottotitolo, setSottotitolo] = useState(opera?.sottotitolo ?? '')
  const [immagine, setImmagine] = useState(opera?.immagine ?? '')
  const [descrizione, setDescrizione] = useState(opera?.descrizione ?? '')
  const [qrSlug, setQrSlug] = useState(opera?.qr_slug ?? '')
  const [info, setInfo] = useState<InfoRow[]>(
    opera?.info.map(i => ({ nome: i.nome, valore: i.valore })) ?? []
  )
  const [errore, setErrore] = useState('')
  const [caricamento, setCaricamento] = useState(false)

  function aggiungiInfo() {
    setInfo(prev => [...prev, { nome: '', valore: '' }])
  }

  function rimuoviInfo(idx: number) {
    setInfo(prev => prev.filter((_, i) => i !== idx))
  }

  function aggiornaInfo(idx: number, campo: 'nome' | 'valore', valore: string) {
    setInfo(prev => prev.map((r, i) => i === idx ? { ...r, [campo]: valore } : r))
  }

  async function salva() {
    if (!titolo.trim() || !immagine.trim() || !descrizione.trim() || !qrSlug.trim()) {
      setErrore('Titolo, immagine, descrizione e slug sono obbligatori.')
      return
    }
    setCaricamento(true)
    setErrore('')
    try {
      const dati: OperaInput = {
        titolo: titolo.trim(),
        sottotitolo: sottotitolo.trim() || null,
        immagine: immagine.trim(),
        descrizione: descrizione.trim(),
        qr_slug: qrSlug.trim(),
        mappa_x: opera?.mappa_x ?? null,
        mappa_y: opera?.mappa_y ?? null,
        info: info.filter(r => r.nome.trim())
      }
      const salvata = opera ? await modificaOpera(opera.id, dati) : await creaOpera(dati)
      onSalva(salvata)
    } catch {
      setErrore('Errore durante il salvataggio.')
    } finally {
      setCaricamento(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onChiudi}>
      <div className="modal-box modal-box-grande" onClick={e => e.stopPropagation()}>
        <h2 className="modal-titolo">{opera ? 'Modifica opera' : 'Nuova opera'}</h2>

        <input
          className="modal-campo"
          placeholder="Titolo *"
          value={titolo}
          onChange={e => setTitolo(e.target.value)}
        />
        <input
          className="modal-campo"
          placeholder="Sottotitolo"
          value={sottotitolo}
          onChange={e => setSottotitolo(e.target.value)}
        />
        <input
          className="modal-campo"
          placeholder="Percorso immagine (es. /img/opera.jpg) *"
          value={immagine}
          onChange={e => setImmagine(e.target.value)}
        />
        <input
          className="modal-campo"
          placeholder="Slug URL (es. cappella-san-benedetto) *"
          value={qrSlug}
          onChange={e => setQrSlug(e.target.value)}
        />
        <textarea
          className="modal-campo modal-textarea"
          placeholder="Descrizione *"
          value={descrizione}
          onChange={e => setDescrizione(e.target.value)}
          rows={4}
        />

        <div className="modal-sezione">
          <p className="modal-sezione-titolo">Informazioni</p>
          {info.map((riga, i) => (
            <div key={i} className="modal-info-riga">
              <input
                className="modal-campo modal-campo-info"
                placeholder="Nome (es. Autore)"
                value={riga.nome}
                onChange={e => aggiornaInfo(i, 'nome', e.target.value)}
              />
              <input
                className="modal-campo modal-campo-info"
                placeholder="Valore"
                value={riga.valore}
                onChange={e => aggiornaInfo(i, 'valore', e.target.value)}
              />
              <button className="modal-btn-rimuovi" onClick={() => rimuoviInfo(i)}>✕</button>
            </div>
          ))}
          <button className="modal-btn-aggiungi-info" onClick={aggiungiInfo}>+ Aggiungi campo</button>
        </div>

        {errore && <p className="modal-errore">{errore}</p>}

        <div className="modal-bottoni">
          <button className="modal-btn-annulla" onClick={onChiudi}>Annulla</button>
          <button className="modal-btn-accedi" onClick={salva} disabled={caricamento}>
            {caricamento ? 'Salvataggio…' : 'Salva'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default FormOpera
