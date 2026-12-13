// Las publicaciones creadas sin marcar el mapa quedaron guardadas en 0,0
export const tieneCoordenadas = (coordenadas) =>
    Boolean(coordenadas && coordenadas.lat && coordenadas.lng)
