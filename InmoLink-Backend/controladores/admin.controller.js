import Property from "../models/property.js";

export const listarPublicaciones = async (req, res) => {
    try {
        const publicaciones = await Property.find()
            .sort({ createdAt: -1 })
            .populate("propietarioId", "name email");
        res.json(publicaciones);
    } catch (error) {
        console.error("Error GET /api/admin/properties:", error);
        res.status(500).json({ msg: "Error al obtener las publicaciones" });
    }
};

export const moderarPublicacion = async (req, res) => {
    const { estado, updatedAt } = req.body;
    if (!["activa", "rechazada"].includes(estado)) {
        return res.status(400).json({ msg: "El estado tiene que ser activa o rechazada" });
    }

    try {
        // Con updatedAt, solo se modera la versión que el administrador vio en pantalla
        const publicacion = await Property.findOneAndUpdate(
            { _id: req.params.id, updatedAt: updatedAt ? new Date(updatedAt) : null },
            { estado },
            { new: true }
        );
        if (!publicacion) {
            return res.status(409).json({ msg: "La publicación cambió o ya no existe. Actualiza la lista y revísala de nuevo." });
        }
        res.json(publicacion);
    } catch (error) {
        console.error("Error PUT /api/admin/properties/:id/estado:", error);
        res.status(500).json({ msg: "Error al moderar la publicación" });
    }
};
