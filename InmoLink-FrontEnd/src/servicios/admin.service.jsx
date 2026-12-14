const pedir = async (url, opciones = {}) => {
    const response = await fetch(url, { credentials: 'include', ...opciones });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const error = new Error(data.msg || 'Error de conexión con el servidor');
        error.status = response.status;
        throw error;
    }
    return data;
};

export const getPublicaciones = () => pedir('/api/admin/properties');

export const moderarPublicacion = ({ _id, updatedAt }, estado) => pedir(`/api/admin/properties/${_id}/estado`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ estado, updatedAt }),
});
