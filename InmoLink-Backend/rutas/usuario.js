import { Router } from "express";
import passport from "passport";
import { setAuthCookie, generateToken } from "../servicios/servicioAuth.js";

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

const router = Router();

// Inicia login redirige a Google
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);

// Google vuelve a esta ruta
router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${FRONTEND_URL}/login`,
  }),
  (req, res) => {
    // Generar token JWT y establecer cookie
    const token = generateToken(req.user);
    setAuthCookie(res, token);
    
    // Redirigir al Frontend con autenticación establecida
    res.redirect(`${FRONTEND_URL}/google/callback`);
  }
);

export default router;
