const COLORES = {
  pendiente: 'text-yellow-800 bg-yellow-100',
  activa: 'text-green-700 bg-green-100',
  rechazada: 'text-red-700 bg-red-100',
  pausada: 'text-gray-600 bg-gray-200',
};

const TEXTOS = {
  publicacion: { pendiente: 'En revisión', activa: 'Publicada', rechazada: 'Rechazada', pausada: 'Pausada' },
  reserva: { pendiente: 'Esperando respuesta', activa: 'Aprobada', rechazada: 'Rechazada', pausada: 'Pausada' },
};

const EtiquetaEstado = ({ estado, tipo }) => (
  <span className={`px-3 py-1 text-xs font-bold rounded-full whitespace-nowrap ${COLORES[estado] || COLORES.pausada}`}>
    {TEXTOS[tipo][estado] || 'Desconocido'}
  </span>
);

export default EtiquetaEstado;
