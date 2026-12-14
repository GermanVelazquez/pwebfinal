import { Router } from "express";
import { authRequired } from "../middlewares/authMiddleware.js";
import { verificarFechas } from "../middlewares/reservationMiddleware.js";
import {
    createReservation,
    getReservationByProperty,
    getReservationByUser,
    getReservationsByHost,
    updateReservation
} from "../controladores/reservation.controller.js";

const router = Router();

router.post("/", authRequired, verificarFechas, createReservation);
//Para ilquilinos
router.get("/", authRequired, getReservationByUser);
//Para anfitriones (ver todas sus reservas)
router.get("/host", authRequired, getReservationsByHost);
//Solo alfitrion (por propiedad)
router.get("/property/:propertyId", authRequired, getReservationByProperty);
//Solo anfitrion: aprobar o rechazar una solicitud
router.put("/:id", authRequired, updateReservation);


export default router;
