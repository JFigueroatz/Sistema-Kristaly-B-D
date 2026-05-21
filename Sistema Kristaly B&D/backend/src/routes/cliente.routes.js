import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";
import { misPuntos, canjearBeneficio } from "../controllers/cliente.controller.js";
import { actualizarPerfil, cambiarPassword } from "../controllers/auth.controller.js";
import { misCitas, agendarCita, cancelarMiCita, disponibilidad } from "../controllers/citas.controller.js";
import { listarServicios } from "../controllers/servicios.controller.js";
import { listarNotificaciones, marcarLeida, marcarTodasLeidas, streamNotificaciones } from "../controllers/notificaciones.controller.js";
import { statsCliente } from "../controllers/dashboard.controller.js";
import { obtenerRecomendaciones, misRecomendaciones } from "../controllers/recomendaciones.controller.js";
import { listarDiasCerrados } from "../controllers/diasCerrados.controller.js";
import { getConfiguracion } from "../controllers/configuracion.controller.js";

const router = Router();
router.use(authMiddleware);

// Perfil
router.put("/perfil", actualizarPerfil);
router.put("/perfil/password", cambiarPassword);

// Dashboard
router.get("/dashboard", statsCliente);

// Puntos y canjes
router.get("/puntos", misPuntos);
router.post("/canjes", canjearBeneficio);

// Servicios
router.get("/servicios", listarServicios);

// Citas
router.get("/citas", misCitas);
router.post("/citas", agendarCita);
router.put("/citas/:id/cancelar", cancelarMiCita);
router.get("/disponibilidad", disponibilidad);

// Notificaciones
router.get("/notificaciones/stream", streamNotificaciones);
router.get("/notificaciones", listarNotificaciones);
router.put("/notificaciones/leer-todas", marcarTodasLeidas);
router.put("/notificaciones/:id/leer", marcarLeida);

// Días cerrados (lectura)
router.get("/dias-cerrados", listarDiasCerrados);

// Configuración (lectura)
router.get("/configuracion", getConfiguracion);

// Recomendaciones IA
router.post("/recomendaciones", obtenerRecomendaciones);
router.get("/recomendaciones", misRecomendaciones);

export default router;
