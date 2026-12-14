import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Navbar from '../componentes/compartidos/Navbar';
import FotoAjustada from '../componentes/compartidos/FotoAjustada';
import EtiquetaEstado from '../componentes/compartidos/EtiquetaEstado';
import { getPublicaciones, moderarPublicacion } from '../servicios/admin.service';

const PESTANIAS = [
  ['pendiente', 'Por aprobar'],
  ['activa', 'Publicadas'],
  ['rechazada', 'Rechazadas'],
  ['pausada', 'Pausadas'],
];

// La última pestaña vista se recuerda para volver a ella después de mirar una casa
let ultimaPestania = 'pendiente';

export default function PanelAdmin() {
  const [publicaciones, setPublicaciones] = useState([]);
  const [pestania, setPestania] = useState(ultimaPestania);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(null);
  const [sinPermiso, setSinPermiso] = useState(false);
  const [error, setError] = useState('');

  const cargar = async () => {
    setError('');
    setCargando(true);
    try {
      setPublicaciones(await getPublicaciones());
    } catch (err) {
      if (err.status === 401 || err.status === 403) setSinPermiso(true);
      else setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const elegir = (estado) => {
    ultimaPestania = estado;
    setPestania(estado);
  };

  const moderar = async (publicacion, estado) => {
    const id = publicacion._id;
    setError('');
    setGuardando(id);
    try {
      const { updatedAt } = await moderarPublicacion(publicacion, estado);
      setPublicaciones((lista) => lista.map((p) => (p._id === id ? { ...p, estado, updatedAt } : p)));
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(null);
    }
  };

  if (sinPermiso) return <Navigate to="/" replace />;

  const visibles = publicaciones.filter((p) => p.estado === pestania);

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar key={publicaciones.filter((p) => p.estado === 'pendiente').length} showBackButton />
      <div className="container mx-auto p-4 md:p-8 max-w-5xl">
        <h1 className="text-3xl font-bold text-gray-800">Panel de administración</h1>
        <p className="text-gray-600 mt-1 mb-6">Las casas se muestran en la página solo después de aprobarlas.</p>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {PESTANIAS.map(([estado, texto]) => (
            <button
              key={estado}
              onClick={() => elegir(estado)}
              aria-pressed={pestania === estado}
              className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${pestania === estado ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-blue-50'}`}
            >
              {texto} ({publicaciones.filter((p) => p.estado === estado).length})
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-4 rounded-xl bg-red-100 text-red-700 flex items-center justify-between gap-4">
            <span>{error}</span>
            <button onClick={cargar} className="font-semibold underline">Actualizar</button>
          </div>
        )}

        {cargando ? (
          <p className="text-gray-500 text-center py-12">Cargando publicaciones...</p>
        ) : visibles.length === 0 ? (
          !error && <p className="text-gray-500 text-center py-12 bg-white rounded-2xl shadow-sm">No hay publicaciones en esta lista.</p>
        ) : (
          <div className="space-y-4">
            {visibles.map((p) => (
              <div key={p._id} className="bg-white rounded-2xl shadow-sm p-4 flex flex-col md:flex-row gap-4 md:items-center">
                {p.fotos?.[0] ? (
                  <FotoAjustada src={p.fotos[0]} alt={p.titulo} className="h-32 w-full md:w-44 rounded-xl flex-shrink-0" />
                ) : (
                  <div className="h-32 w-full md:w-44 rounded-xl flex-shrink-0 bg-gray-100 flex items-center justify-center text-sm text-gray-400">Sin fotos</div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900 break-words min-w-0">{p.titulo}</h2>
                    <EtiquetaEstado estado={p.estado} tipo="publicacion" />
                  </div>
                  <p className="text-gray-600 text-sm break-words">{p.ubicacion} · ${p.precio.toLocaleString()} por noche</p>
                  <p className="text-gray-500 text-sm break-words">
                    Dueño: {p.propietarioId ? `${p.propietarioId.name || ''} (${p.propietarioId.email})` : 'cuenta eliminada'}
                  </p>
                  <Link to={`/perfil/alquiler/${p._id}`} className="text-blue-600 text-sm font-medium hover:underline">Ver publicación completa</Link>
                </div>
                <div className="flex md:flex-col gap-2">
                  {p.estado !== 'activa' && (
                    <button
                      onClick={() => moderar(p, 'activa')}
                      disabled={guardando === p._id}
                      className="flex-1 px-5 py-2 rounded-full bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-50"
                    >
                      Aprobar
                    </button>
                  )}
                  {p.estado !== 'rechazada' && (
                    <button
                      onClick={() => moderar(p, 'rechazada')}
                      disabled={guardando === p._id}
                      className="flex-1 px-5 py-2 rounded-full border border-red-300 text-red-600 font-medium hover:bg-red-50 disabled:opacity-50"
                    >
                      Rechazar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
