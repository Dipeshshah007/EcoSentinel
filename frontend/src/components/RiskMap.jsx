import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import { Link } from 'react-router-dom'

const COLORS = { LOW: '#39D98A', MODERATE: '#F2B441', HIGH: '#FF6A5C', CRITICAL: '#FF3B5C' }

export default function RiskMap({ locations, assessmentsByLocation }) {
  const center = locations.length
    ? [locations[0].latitude, locations[0].longitude]
    : [20, 0]

  return (
    <div className="overflow-hidden rounded-2xl border border-line" style={{ height: 420 }}>
      <MapContainer center={center} zoom={locations.length ? 3 : 2} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap &copy; CARTO'
        />
        {locations.map((loc) => {
          const a = assessmentsByLocation[loc.id]
          const color = COLORS[a?.risk_level] || '#4FD2E8'
          return (
            <CircleMarker
              key={loc.id}
              center={[loc.latitude, loc.longitude]}
              radius={a ? 8 + a.overall_risk_score / 12 : 7}
              pathOptions={{ color, fillColor: color, fillOpacity: 0.55, weight: 2 }}
            >
              <Popup>
                <div className="font-body">
                  <p className="font-semibold">{loc.name}</p>
                  {a ? (
                    <>
                      <p className="text-xs">Risk: <strong style={{ color }}>{a.risk_level}</strong> ({Math.round(a.overall_risk_score)}/100)</p>
                    </>
                  ) : <p className="text-xs opacity-70">Not yet assessed</p>}
                  <Link to={`/location/${loc.id}`} className="text-xs underline">View details →</Link>
                </div>
              </Popup>
            </CircleMarker>
          )
        })}
      </MapContainer>
    </div>
  )
}
