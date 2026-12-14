const API_URL = '/reservation';

export const createReservation = async (reservationData) => {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify(reservationData),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error al crear la reserva');
        }

        return await response.json();
    } catch (error) {
        console.error('Error en createReservation:', error);
        throw error;
    }
};

export const getMyReservations = async () => {
    try {
        const response = await fetch(API_URL, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
        });

        if (!response.ok) {
            const error = new Error('Error al obtener reservas');
            error.status = response.status;
            throw error;
        }

        return await response.json();
    } catch (error) {
        console.error('Error en getMyReservations:', error);
        throw error;
    }
};

// Reservas que otras personas pidieron sobre las casas del usuario
export const getSolicitudes = async () => {
    const response = await fetch(`${API_URL}/host`, { credentials: 'include' });
    if (!response.ok) throw new Error('Error al obtener las solicitudes');
    return response.json();
};

export const responderReserva = async (id, estado) => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ estado }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Error al responder la reserva');
    return data;
};
