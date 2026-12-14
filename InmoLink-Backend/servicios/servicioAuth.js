import dotenv from 'dotenv';
dotenv.config();
import jwt from "jsonwebtoken";

export const generateToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET no está definida en las variables de entorno.");
    }

    return jwt.sign(
        { id: user._id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );
}

export const setAuthCookie = (res, token) => {
    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 3600000 // 1 hora
    });
};

export const setAuthResponse = (res, user, isNewUser = false) => {
    const token = generateToken(user);
    setAuthCookie(res, token); 

    return res.json({
        msg: isNewUser ? 'Usuario registrado correctamente' : 'Login exitoso',
        token,
        user: {
            id: user._id,
            email: user.email,
            name: user.name,
            rol: user.rol
        }
    });
};