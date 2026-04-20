import { useState, useRef } from 'react'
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
}

const VB_W = 200
const VB_H = 480
const GRID = 10

const snap = (v: number) => Math.round(v / GRID) * GRID

const CAPPELLE_SX_Y = [84, 130, 176, 222, 268, 314, 358]
const CAPPELLE_DX_Y = [91, 143, 195, 247, 299, 351]

function PiantinaChiesa({ opere, slugAttivo, visitati = new Set(), modificabile, posizione, onCambiaPos }: Props) {
  const navigate = useNavigate()
  const svgRef = useRef<SVGSVGElement>(null)
  const [popup, setPopup] = useState<{ ops: Opera[]; px: number; py: number } | null>(null)

  function toSvgCoords(e: React.MouseEvent<SVGSVGElement>) {
    const svg = svgRef.current!
    const rect = svg.getBoundingClientRect()
    return {
      x: snap(((e.clientX - rect.left) / rect.width) * VB_W),
      y: snap(((e.clientY - rect.top) / rect.height) * VB_H),
    }
  }

  function handleSvgClick(e: React.MouseEvent<SVGSVGElement>) {
    if (modificabile && onCambiaPos) {
      const { x, y } = toSvgCoords(e)
      onCambiaPos(x, y)
    }
    setPopup(null)
  }

  function handlePinClick(e: React.MouseEvent, ops: Opera[], px: number, py: number) {
    e.stopPropagation()
    if (modificabile) return
    if (ops.length === 1) {
      navigate(`/opera/${ops[0].qr_slug}`)
    } else {
      setPopup({ ops, px, py })
    }
  }

  // Raggruppa opere per posizione (con snap)
  const gruppi = new Map<string, Opera[]>()
  for (const op of opere) {
    if (op.mappa_x == null || op.mappa_y == null) continue
    const k = `${snap(op.mappa_x)},${snap(op.mappa_y)}`
    if (!gruppi.has(k)) gruppi.set(k, [])
    gruppi.get(k)!.push(op)
  }

  return (
    <div className="planimetria-wrap" onClick={() => setPopup(null)}>
      <svg
        ref={svgRef}
        className={`planimetria-svg${modificabile ? ' modificabile' : ''}`}
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        onClick={handleSvgClick}
      >
        {/* Sfondo */}
        <rect width={VB_W} height={VB_H} fill="#faf9f7" />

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

        {/* Griglia visibile solo in edit mode */}
        {modificabile && (
          <g opacity="0.12" pointerEvents="none">
            {Array.from({ length: VB_W / GRID + 1 }, (_, i) => (
              <line key={`gv${i}`} x1={i * GRID} y1="0" x2={i * GRID} y2={VB_H} stroke="#333" strokeWidth="0.5" />
            ))}
            {Array.from({ length: VB_H / GRID + 1 }, (_, i) => (
              <line key={`gh${i}`} x1="0" y1={i * GRID} x2={VB_W} y2={i * GRID} stroke="#333" strokeWidth="0.5" />
            ))}
          </g>
        )}

        {/* Pallini delle opere */}
        {[...gruppi.entries()].map(([k, ops]) => {
          const [px, py] = k.split(',').map(Number)
          const isAttivo = ops.some(o => o.qr_slug === slugAttivo)
          const isVisitato = !isAttivo && ops.some(o => visitati.has(o.qr_slug))
          const fill = isAttivo ? '#2d6a4f' : isVisitato ? '#2d6a4f' : 'white'
          return (
            <g key={k} onClick={e => handlePinClick(e, ops, px, py)} style={{ cursor: modificabile ? 'crosshair' : 'pointer' }}>
              <circle cx={px} cy={py} r="6" fill={fill} stroke="#2d6a4f" strokeWidth="1.5" />
              {ops.length > 1 && (
                <text x={px} y={py + 3.5} textAnchor="middle" fontSize="5.5" fill={isAttivo ? 'white' : '#1a3a2a'} fontWeight="bold">{ops.length}</text>
              )}
              {isAttivo && <circle cx={px} cy={py} r="2.5" fill="white" />}
            </g>
          )
        })}

        {/* Pin rosso posizione corrente in edit mode */}
        {modificabile && posizione?.x != null && posizione?.y != null && (
          <g pointerEvents="none">
            <circle cx={posizione.x} cy={posizione.y} r="7" fill="#e63946" stroke="#c1121f" strokeWidth="2" />
            <circle cx={posizione.x} cy={posizione.y} r="2.5" fill="white" />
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

      {/* Popup per più opere sulla stessa posizione */}
      {popup && (
        <div
          className="planimetria-popup"
          style={{
            left: `calc(${(popup.px / VB_W) * 100}% + 10px)`,
            top: `calc(${(popup.py / VB_H) * 100}% - 16px)`,
          }}
          onClick={e => e.stopPropagation()}
        >
          {popup.ops.map(op => (
            <button key={op.id} className="planimetria-popup-voce" onClick={() => navigate(`/opera/${op.qr_slug}`)}>
              {op.titolo}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default PiantinaChiesa
