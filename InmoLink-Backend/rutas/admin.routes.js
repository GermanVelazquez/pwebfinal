import { Router } from "express";
import { authRequired } from "../middlewares/authMiddleware.js";
import { adminRequired } from "../middlewares/adminMiddleware.js";
import { listarPublicaciones, moderarPublicacion } from "../controladores/admin.controller.js";

const router = Router();

router.use(authRequired, adminRequired);

router.get("/properties", listarPublicaciones);
router.put("/properties/:id/estado", moderarPublicacion);

export default router;
