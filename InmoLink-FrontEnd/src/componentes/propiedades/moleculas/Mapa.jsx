import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import '../leafletIcono'
import { tieneCoordenadas } from '../coordenadas'
import SectionTitle from '../atomos/SectionTitle'

const POSICION_INICIAL = [-33.666667, -65.466667]

const ClickHandler = ({ handleLocationChange }) => {
    useMapEvents({ click: handleLocationChange })
    return null
}

const Mapa = ({ handleLocationChange, coordenadas }) => {
    const elegida = tieneCoordenadas(coordenadas)
    const posicion = elegida ? [coordenadas.lat, coordenadas.lng] : POSICION_INICIAL

    return (
        <div>
            <SectionTitle>Ubicación</SectionTitle>
            <p className={`mb-3 text-sm ${elegida ? 'text-green-700' : 'text-gray-500'}`}>
                {elegida
                    ? 'Ubicación marcada. Haz clic en otro punto para cambiarla.'
                    : 'Haz clic en el mapa para marcar dónde está la propiedad.'}
            </p>
            {/* z-0 evita que el mapa tape los menús de la página */}
            <MapContainer className="h-80 w-full relative z-0 rounded-xl" center={posicion} zoom={13}>
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <ClickHandler handleLocationChange={handleLocationChange} />
                {elegida && <Marker position={posicion} />}
            </MapContainer>
        </div>
    )
}

export default Mapa
