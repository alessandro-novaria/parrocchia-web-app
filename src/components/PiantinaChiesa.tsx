import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Opera } from '../api'
import '../style/PiantinaChiesa.css'

interface Props {
  opere: Opera[]
  slugAttivo?: string
  visitati?: Set<string>
  modificabile?: boolean
  posizione?: { x: number | null; y: number | null }
  onCambiaPos?: (x: number, y: number) => void
  planimetriaPath?: string | null
  planimetriaDimensione?: number | null
  planimetriaOrizzontale?: boolean
}

// Costanti per dimensioni planimetria
const VB_W = 200
const VB_H = 480

// Coordinate Y delle cappelle
const CAPPELLE_SX_Y = [84, 130, 176, 222, 268, 314, 358]
const CAPPELLE_DX_Y = [91, 143, 195, 247, 299, 351]

//* ----------------------------------------------------------------------------------------------------
//* Componente PiantinaChiesa
function PiantinaChiesa({ opere, slugAttivo, visitati = new Set(), modificabile, posizione, onCambiaPos, planimetriaPath, planimetriaDimensione, planimetriaOrizzontale }: Props) {
  // Navigate per navigazione programmatica al click sull'opera
  const navigate = useNavigate()

  // Ref all'SVG per calcolare coordinate click relative alla planimetria
  const svgRef = useRef<SVGSVGElement>(null)

  // Dimensioni del viewBox: se c'è una planimetria custom, rispetta l'orientamento scelto
  const hasCustom = Boolean(planimetriaPath)
  const vbW = hasCustom && planimetriaOrizzontale ? VB_H : VB_W
  const vbH = hasCustom && planimetriaOrizzontale ? VB_W : VB_H

  // Max-width del contenitore: usa dimensione impostata, altrimenti 100% se custom, 280px se hardcoded
  const wrapStyle = hasCustom
    ? { maxWidth: planimetriaDimensione ? `${planimetriaDimensione}px` : '100%' }
    : undefined

  //* ----------------------------------------------------------------------------------------------------
  //* Funzioni di gestione click e coordinate
  // Converte le coordinate del click in coordinate SVG (arrotondate all'intero più vicino)
  function toSvgCoords(e: React.MouseEvent<SVGSVGElement>) {
    const svg = svgRef.current!
    const rect = svg.getBoundingClientRect()
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * vbW),
      y: Math.round(((e.clientY - rect.top) / rect.height) * vbH),
    }
  }

  // Funzione per gestire il click sulla planimetria in edit mode
  function handleSvgClick(e: React.MouseEvent<SVGSVGElement>) {
    if (modificabile && onCambiaPos) {
      const { x, y } = toSvgCoords(e)
      onCambiaPos(x, y)
    }
  }

  /* Funzione per gestire il click su un pallino opera (se sono in edit mode, ignoro il click sul pallino,
  altrimenti, navigo alla pagina dell'opera corrispondente) */
  function handlePinClick(e: React.MouseEvent, op: Opera) {
    e.stopPropagation()
    if (modificabile) return
    navigate(`/opera/${op.qr_slug}`)
  }

  //* ----------------------------------------------------------------------------------------------------
  //* Render
  return (
    <div className="planimetria-wrap" style={wrapStyle}>
      <svg
        ref={svgRef}
        className={`planimetria-svg${modificabile ? ' modificabile' : ''}`}
        viewBox={`0 0 ${vbW} ${vbH}`}
        onClick={handleSvgClick}
      >
        {/* Sfondo */}
        <rect width={vbW} height={vbH} fill="#ffffff" />

        {hasCustom ? (
          /* Planimetria caricata dall'admin — in orizzontale applico rotate(90°) per ruotare il contenuto dell'SVG */
          planimetriaOrizzontale
            ? <image href={planimetriaPath!} x="0" y="0" width={VB_W} height={VB_H} transform={`translate(${VB_H}, 0) rotate(90)`} preserveAspectRatio="none" />
            : <image href={planimetriaPath!} x="0" y="0" width={VB_W} height={VB_H} preserveAspectRatio="xMidYMid meet" />
        ) : (
          /* Planimetria hardcoded di default */
          <>
            {/* Presbiterio */}
            <rect x="60" y="12" width="80" height="55" fill="#e3dccb" stroke="#7a6a5a" strokeWidth="2" />
            <text x="100" y="44" textAnchor="middle" fontSize="7" fill="#5a4a3a" fontFamily="serif">Presbiterio</text>

            {/* Arco trionfale */}
            <rect x="65" y="65" width="70" height="13" fill="#7a6a5a" />
            <text x="100" y="74.5" textAnchor="middle" fontSize="5" fill="#e8e0d0" fontFamily="sans-serif">Arco Trionfale</text>

            {/* Navata centrale */}
            <rect x="65" y="78" width="70" height="330" fill="#ece7db" stroke="#7a6a5a" strokeWidth="2" />

            {/* Ingresso */}
            <rect x="58" y="407" width="84" height="50" fill="#e3dccb" stroke="#7a6a5a" strokeWidth="2" />
            <text x="100" y="436" textAnchor="middle" fontSize="7" fill="#5a4a3a" fontFamily="serif">Ingresso</text>

            {/* Cappelle sinistra (7) */}
            {CAPPELLE_SX_Y.map((y, i) => (
              <g key={`L${i}`}>
                <rect x="20" y={y} width="45" height="38" fill="#e3dccb" stroke="#7a6a5a" strokeWidth="1.5" />
                <text x="42" y={y + 22} textAnchor="middle" fontSize="6" fill="#6a5a4a" fontFamily="serif">Cap. {i + 1}</text>
              </g>
            ))}

            {/* Cappelle destra (6) */}
            {CAPPELLE_DX_Y.map((y, i) => (
              <g key={`R${i}`}>
                <rect x="135" y={y} width="45" height="38" fill="#e3dccb" stroke="#7a6a5a" strokeWidth="1.5" />
                <text x="157" y={y + 22} textAnchor="middle" fontSize="6" fill="#6a5a4a" fontFamily="serif">Cap. {i + 1}</text>
              </g>
            ))}

            {/* Pulpito (tra 4a e 5a cappella sinistra) */}
            <rect x="17" y="260" width="22" height="8" fill="#a09080" stroke="#7a6a5a" strokeWidth="1" />
            <text x="28" y="275" textAnchor="middle" fontSize="4.5" fill="#4a3a2a" fontFamily="serif">Pulpito</text>
          </>
        )}

        {/* Pallini delle opere */}
        {opere.filter(op => op.mappa_x != null && op.mappa_y != null).map(op => {
          const isAttivo = op.qr_slug === slugAttivo
          const isVisitato = !isAttivo && visitati.has(op.qr_slug)
          const fill = isAttivo || isVisitato ? '#2d6a4f' : 'white'
          return (
            <g key={op.id} onClick={e => handlePinClick(e, op)} style={{ cursor: modificabile ? 'crosshair' : 'pointer' }}>
              <circle cx={op.mappa_x!} cy={op.mappa_y!} r="4.5" fill={fill} stroke="#2d6a4f" strokeWidth="1.5" />
              {isAttivo && <circle cx={op.mappa_x!} cy={op.mappa_y!} r="2" fill="white" />}
            </g>
          )
        })}

        {/* Pin rosso posizione corrente in edit mode */}
        {modificabile && posizione?.x != null && posizione?.y != null && (
          <g pointerEvents="none">
            <circle cx={posizione.x} cy={posizione.y} r="4.5" fill="#e63946" stroke="#c1121f" strokeWidth="2" />
            <circle cx={posizione.x} cy={posizione.y} r="2" fill="white" />
          </g>
        )}
      </svg>

      {/* Legenda */}
      {!modificabile && (
        <div className="planimetria-legenda">
          <div className="legenda-voce"><span className="legenda-dot legenda-dot-attivo" />Sei qui</div>
          <div className="legenda-voce"><span className="legenda-dot" style={{ background: '#2d6a4f' }} />Visitata</div>
          <div className="legenda-voce"><span className="legenda-dot legenda-dot-vuoto" />Non visitata</div>
        </div>
      )}

      {/* Suggerimento in edit mode */}
      {modificabile && (
        <p className="planimetria-hint">
          {posizione?.x != null
            ? `Posizione: (${posizione.x}, ${posizione.y}) — clicca per spostare`
            : 'Clicca sulla planimetria per posizionare il pallino'}
        </p>
      )}
    </div>
  )
}

export default PiantinaChiesa
