import Reservation from "../models/reservation.js";
import Property from "../models/property.js";

export const createReservation = async (req, res) => {
    const { propiedadId, fechaInicio, fechaFin, precioTotal } = req.body;
    try {
        const property = await Property.findById(propiedadId);
        if (!property || property.estado !== 'activa') {
            return res.status(404).json({ message: "Esta propiedad no está disponible para reservar" });
        }
        if (property.propietarioId.toString() === req.user) {
            return res.status(400).json({ message: "No puedes reservar tu propia propiedad" });
        }

        const newReservation = new Reservation({
            propiedadId,
            inquilinoId: req.user,
            propietarioId: property.propietarioId,
            fechaInicio,
            fechaFin,
            precioTotal
        });
        const savedReservation = await newReservation.save()
        res.status(201).json(savedReservation)
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
}

export const getReservationByUser = async (req, res) => {
    try {
        const reservas = await Reservation.find({ inquilinoId: req.user })
            .populate('propiedadId') 
            .sort({ fechaInicio: 1 }); 

        res.status(200).json(reservas);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

export const getReservationsByHost = async (req, res) => {
    try {
        const reservas = await Reservation.find({ propietarioId: req.user })
            .populate('propiedadId')
            .populate('inquilinoId', 'name email telefono')
            .sort({ createdAt: -1 }); 

        res.status(200).json(reservas);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

export const getReservationByProperty = async (req, res) => {
    const { propertyId } = req.params;
    try {
        const reservas = await Reservation.find({ propiedadId: propertyId, propietarioId: req.user });
        res.status(200).json(reservas);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

export const updateReservation = async (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;

    if (!['activa', 'rechazada'].includes(estado)) {
        return res.status(400).json({ message: "Solo se puede aprobar o rechazar la reserva" });
    }

    try {
        const reserva = await Reservation.findById(id);

        if (!reserva) return res.status(404).json({ message: "Reserva no encontrada" });
        if (reserva.propietarioId.toString() !== req.user) {
            return res.status(403).json({ message: "Solo el dueño de la propiedad puede responder esta reserva" });
        }
        if (reserva.estado !== 'pendiente') {
            return res.status(409).json({ message: "Esta reserva ya fue respondida" });
        }

        reserva.estado = estado;
        await reserva.save();

        res.status(200).json(reserva);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};
