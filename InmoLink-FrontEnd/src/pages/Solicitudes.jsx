import { useEffect, useState } from 'react';
import Navbar from '../componentes/compartidos/Navbar';
import EtiquetaEstado from '../componentes/compartidos/EtiquetaEstado';
import { getSolicitudes, responderReserva } from '../servicios/reservation.service';

// Se guardan a medianoche UTC: sin timeZone, en Argentina se verían un día antes
const formatearFecha = (fecha) => new Date(fecha).toLocaleDateString('es-ES', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
});

export default function Solicitudes() {
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(null);
  const [error, setError] = useState('');

  const cargar = async () => {
    setError('');
    setCargando(true);
    try {
      setReservas(await getSolicitudes());
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const responder = async (id, estado) => {
    setError('');
    setGuardando(id);
    try {
      await responderReserva(id, estado);
      setReservas((lista) => lista.map((r) => (r._id === id ? { ...r, estado } : r)));
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(null);
    }
  };

  const pendientes = reservas.filter((r) => r.estado === 'pendiente');
  const respondidas = reservas.filter((r) => r.estado !== 'pendiente');

  const tarjeta = (r) => (
    <div key={r._id} className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="min-w-0">
        <h3 className="font-semibold text-gray-800 break-words">{r.propiedadId?.titulo || 'Propiedad eliminada'}</h3>
        <p className="text-sm text-gray-600">{formatearFecha(r.fechaInicio)} - {formatearFecha(r.fechaFin)} · ${r.precioTotal.toLocaleString()}</p>
        <p className="text-sm text-gray-500 break-words">
          {r.inquilinoId
            ? <>Pide: {r.inquilinoId.name} ({r.inquilinoId.email}{r.inquilinoId.telefono && `, ${r.inquilinoId.telefono}`})</>
            : 'La cuenta que pidió la reserva fue eliminada'}
        </p>
      </div>
      {r.estado === 'pendiente' ? (
        <div className="flex gap-2">
          <button
            onClick={() => responder(r._id, 'activa')}
            disabled={guardando === r._id}
            className="flex-1 px-5 py-2 rounded-full bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-50"
          >
            Aprobar
          </button>
          <button
            onClick={() => responder(r._id, 'rechazada')}
            disabled={guardando === r._id}
            className="flex-1 px-5 py-2 rounded-full border border-red-300 text-red-600 font-medium hover:bg-red-50 disabled:opacity-50"
          >
            Rechazar
          </button>
        </div>
      ) : <div><EtiquetaEstado estado={r.estado} tipo="reserva" /></div>}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar key={pendientes.length} showBackButton />
      <div className="container mx-auto p-4 md:p-8 max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-800">Solicitudes de reserva</h1>
        <p className="text-gray-600 mt-1 mb-6">Personas que quieren reservar tus casas.</p>

        {error && (
          <div className="mb-4 p-4 rounded-xl bg-red-100 text-red-700 flex items-center justify-between gap-4">
            <span>{error}</span>
            <button onClick={cargar} className="font-semibold underline">Actualizar</button>
          </div>
        )}

        {cargando ? (
          <p className="text-gray-500 text-center py-12">Cargando solicitudes...</p>
        ) : (
          <div className="space-y-8">
            <section className="bg-white rounded-3xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-blue-600 mb-4">Por responder</h2>
              <div className="space-y-4">
                {pendientes.length > 0 ? pendientes.map(tarjeta) : <p className="text-gray-400 text-center py-4">No tienes solicitudes por responder.</p>}
              </div>
            </section>
            {respondidas.length > 0 && (
              <section className="bg-white rounded-3xl shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-600 mb-4">Respondidas</h2>
                <div className="space-y-4">{respondidas.map(tarjeta)}</div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
