import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import FotoAjustada from '../../compartidos/FotoAjustada'

const FOTO_POR_DEFECTO = 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=2670'

const VisorFotos = ({ fotos, titulo }) => {
    const lista = fotos && fotos.length > 0 ? fotos : [FOTO_POR_DEFECTO]
    const [actual, setActual] = useState(0)
    const [ampliada, setAmpliada] = useState(false)
    const total = lista.length
    const mover = (paso) => setActual((i) => (i + paso + total) % total)

    useEffect(() => {
        if (!ampliada) return
        const manejarTecla = (e) => {
            if (e.key === 'Escape') setAmpliada(false)
            if (e.key === 'ArrowRight') setActual((i) => (i + 1) % total)
            if (e.key === 'ArrowLeft') setActual((i) => (i - 1 + total) % total)
        }
        window.addEventListener('keydown', manejarTecla)
        document.body.style.overflow = 'hidden'
        return () => {
            window.removeEventListener('keydown', manejarTecla)
            document.body.style.overflow = ''
        }
    }, [ampliada, total])

    return (
        <div className="mb-8">
            <button
                type="button"
                onClick={() => setAmpliada(true)}
                className="relative block w-full rounded-3xl overflow-hidden shadow-lg cursor-zoom-in"
                aria-label="Ampliar foto"
            >
                <FotoAjustada src={lista[actual]} alt={titulo || 'Foto de la propiedad'} className="h-72 md:h-[520px]" />
                <span className="absolute bottom-4 right-4 bg-black/60 text-white text-sm px-3 py-1 rounded-full">
                    Ampliar{total > 1 && ` · ${actual + 1}/${total}`}
                </span>
            </button>

            {total > 1 && (
                <div className="flex gap-3 mt-4 p-1 overflow-x-auto">
                    {lista.map((foto, i) => (
                        <button
                            key={foto}
                            type="button"
                            onClick={() => setActual(i)}
                            aria-label={`Ver foto ${i + 1}`}
                            className={`flex-shrink-0 rounded-xl overflow-hidden ${i === actual ? 'ring-2 ring-blue-600' : 'opacity-70 hover:opacity-100'}`}
                        >
                            <img src={foto} alt="" className="h-20 w-28 object-cover" />
                        </button>
                    ))}
                </div>
            )}

            {ampliada && createPortal(
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Foto ampliada"
                    className="fixed inset-0 z-[100] bg-black/90 p-4 md:p-12"
                    onClick={() => setAmpliada(false)}
                >
                    <img src={lista[actual]} alt={titulo || 'Foto de la propiedad'} className="w-full h-full object-contain" />
                    <button type="button" autoFocus aria-label="Cerrar" className="absolute top-4 right-4 h-11 w-11 rounded-full bg-white/90 text-2xl text-gray-800">×</button>
                    {total > 1 && (
                        <>
                            <button type="button" aria-label="Foto anterior" onClick={(e) => { e.stopPropagation(); mover(-1) }} className="absolute left-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/90 text-2xl text-gray-800">‹</button>
                            <button type="button" aria-label="Foto siguiente" onClick={(e) => { e.stopPropagation(); mover(1) }} className="absolute right-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/90 text-2xl text-gray-800">›</button>
                        </>
                    )}
                </div>,
                document.body
            )}
        </div>
    )
}

export default VisorFotos
