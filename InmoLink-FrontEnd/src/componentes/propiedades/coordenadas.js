// Las publicaciones creadas sin marcar el mapa quedaron guardadas en 0,0
export const tieneCoordenadas = (coordenadas) =>
    Boolean(coordenadas && coordenadas.lat && coordenadas.lng)

// Devuelve qué falta de la dirección, o null si está completa
export const faltaDireccion = ({ ubicacion, coordenadas }) => {
    if (!ubicacion || !ubicacion.trim()) return 'Escribe la dirección de la propiedad.'
    if (!tieneCoordenadas(coordenadas)) return 'Marca en el mapa dónde está la propiedad.'
    return null
}
