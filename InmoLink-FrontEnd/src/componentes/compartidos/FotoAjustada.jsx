// Muestra la foto entera, sin recortarla ni estirarla. El espacio que sobra
// se completa con la misma foto desenfocada.
const FotoAjustada = ({ src, alt, className = '' }) => (
  <div className={`relative overflow-hidden bg-gray-200 ${className}`}>
    <img src={src} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-60" />
    <img src={src} alt={alt} className="relative w-full h-full object-contain" />
  </div>
);

export default FotoAjustada;
