import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl
L.Icon.Default.mergeOptions({ iconUrl: markerIcon, iconRetinaUrl: markerIcon2x, shadowUrl: markerShadow })

// Props per il componente MappaLeaflet
interface Props {
  lat: number
  lon: number
  altezza?: string
  className?: string
}

//* ----------------------------------------------------------------------------------------------------
//* Componente MappaLeaflet — mostra una mappa centrata su latitudine e longitudine specificate, con un marker
export default function MappaLeaflet({ lat, lon, altezza = '320px', className }: Props) {
  const contenitoreRef = useRef<HTMLDivElement>(null)
  const mappaRef = useRef<L.Map | null>(null)

  // UseEffect per inizializzare la mappa al montaggio del componente e aggiornale
  useEffect(() => {
    if (!contenitoreRef.current) return

    if (mappaRef.current) {
      mappaRef.current.remove()
      mappaRef.current = null
    }

    const mappa = L.map(contenitoreRef.current, { zoomControl: true, scrollWheelZoom: false }).setView([lat, lon], 16)
    mappaRef.current = mappa

    // Aggiunge il layer della mappa e un marker alla posizione specificata
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20,
    }).addTo(mappa)

    L.marker([lat, lon]).addTo(mappa)

    return () => {
      mappa.remove()
      mappaRef.current = null
    }
  }, [lat, lon])

  return <div ref={contenitoreRef} className={className} style={{ height: altezza, width: '100%', borderRadius: '8px', overflow: 'hidden', position: 'relative', zIndex: 0 }} />
}
