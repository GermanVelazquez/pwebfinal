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
    const { estado } = req.body;
    if (!["activa", "rechazada"].includes(estado)) {
        return res.status(400).json({ msg: "El estado tiene que ser activa o rechazada" });
    }

    try {
        const publicacion = await Property.findByIdAndUpdate(req.params.id, { estado }, { new: true });
        if (!publicacion) return res.status(404).json({ msg: "Propiedad no encontrada" });
        res.json(publicacion);
    } catch (error) {
        console.error("Error PUT /api/admin/properties/:id/estado:", error);
        res.status(500).json({ msg: "Error al moderar la publicación" });
    }
};
