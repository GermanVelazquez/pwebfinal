import User from "../models/user.js";

// Va después de authRequired. El rol se lee de la base: no se confía en lo que mande el navegador.
export const adminRequired = async (req, res, next) => {
    try {
        const usuario = await User.findById(req.user);
        if (usuario?.rol !== "admin") {
            return res.status(403).json({ msg: "Solo un administrador puede hacer esto" });
        }
        next();
    } catch (error) {
        console.error("Error al verificar el rol:", error);
        res.status(500).json({ msg: "Error en el servidor" });
    }
};
