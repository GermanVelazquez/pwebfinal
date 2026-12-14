import bcrypt from "bcryptjs";
import User from "../models/user.js";

// La cuenta de administrador sale de las variables de entorno, así la contraseña no queda en el
// repositorio. Se revisa en cada arranque: si cambia la variable, cambia la contraseña.
export const crearAdmin = async () => {
    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;

    try {
        const email = ADMIN_EMAIL.trim().toLowerCase();
        const admin = await User.findOne({ email }).select("+password")
            || new User({ email, name: "Administrador" });

        const alDia = admin.rol === "admin" && admin.password
            && await bcrypt.compare(ADMIN_PASSWORD, admin.password);
        if (alDia) return;

        admin.rol = "admin";
        admin.password = await bcrypt.hash(ADMIN_PASSWORD, 10);
        await admin.save();
    } catch (error) {
        console.error("No se pudo preparar la cuenta de administrador:", error.message);
    }
};
