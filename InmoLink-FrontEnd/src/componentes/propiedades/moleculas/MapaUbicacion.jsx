import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import '../leafletIcono'
import { tieneCoordenadas } from '../coordenadas'

const MapaUbicacion = ({ coordenadas, ubicacion }) => {
    const marcada = tieneCoordenadas(coordenadas)
    const posicion = marcada ? [coordenadas.lat, coordenadas.lng] : null
    const busqueda = marcada ? posicion.join(',') : ubicacion || ''

    return (
        <div>
            {marcada ? (
                <MapContainer
                    className="h-64 w-full relative z-0 rounded-2xl"
                    center={posicion}
                    zoom={15}
                    scrollWheelZoom={false}
                >
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <Marker position={posicion} />
                </MapContainer>
            ) : (
                <p className="text-gray-500">El dueño no marcó la ubicación en el mapa.</p>
            )}
            <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(busqueda)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-4 bg-white border border-blue-200 px-4 py-2 rounded-full shadow-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
            >
                Ver en Google Maps
            </a>
        </div>
    )
}

export default MapaUbicacion
