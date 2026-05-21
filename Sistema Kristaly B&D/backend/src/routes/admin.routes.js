import { Router } from "express";
import { authMiddleware, soloAdmin, sseAuth } from "../middleware/auth.js";
import { actualizarPerfil, cambiarPassword } from "../controllers/auth.controller.js";
import { getConfiguracion, updateConfiguracion } from "../controllers/configuracion.controller.js";
import { listarDiasCerrados, crearDiaCerrado, eliminarDiaCerrado } from "../controllers/diasCerrados.controller.js";
import { listarClientas, crearClienta, actualizarClienta, eliminarClienta } from "../controllers/clientas.controller.js";
import { listarServicios, crearServicio, actualizarServicio, eliminarServicio } from "../controllers/servicios.controller.js";
import { listarBeneficios, crearBeneficio, actualizarBeneficio, eliminarBeneficio } from "../controllers/beneficios.controller.js";
import { listarVisitas, registrarVisita, eliminarVisita } from "../controllers/visitas.controller.js";
import { listarCanjes, crearCanje, usarCanje, cancelarCanje, reactivarCanje, eliminarCanje } from "../controllers/canjes.controller.js";
import { listarCitas, crearCita, actualizarEstadoCita, eliminarCita, listarBloques, toggleBloque, disponibilidad } from "../controllers/citas.controller.js";
import { statsAdmin } from "../controllers/dashboard.controller.js";
import { listarNotificaciones, marcarLeida, marcarTodasLeidas, streamNotificaciones } from "../controllers/notificaciones.controller.js";

const router = Router();
router.use(authMiddleware, soloAdmin);

// Configuración
router.get("/configuracion", getConfiguracion);
router.put("/configuracion", updateConfiguracion);

// Días cerrados
router.get("/dias-cerrados", listarDiasCerrados);
router.post("/dias-cerrados", crearDiaCerrado);
router.delete("/dias-cerrados/:id", eliminarDiaCerrado);

// Perfil admin
router.put("/perfil", actualizarPerfil);
router.put("/perfil/password", cambiarPassword);

// Dashboard
router.get("/stats", statsAdmin);

// Notificaciones admin
router.get("/notificaciones/stream", streamNotificaciones);
router.get("/notificaciones", listarNotificaciones);
router.put("/notificaciones/leer-todas", marcarTodasLeidas);
router.put("/notificaciones/:id/leer", marcarLeida);

// Clientas
router.get("/clientas", listarClientas);
router.post("/clientas", crearClienta);
router.put("/clientas/:id", actualizarClienta);
router.delete("/clientas/:id", eliminarClienta);

// Servicios
router.get("/servicios", listarServicios);
router.post("/servicios", crearServicio);
router.put("/servicios/:id", actualizarServicio);
router.delete("/servicios/:id", eliminarServicio);

// Beneficios
router.get("/beneficios", listarBeneficios);
router.post("/beneficios", crearBeneficio);
router.put("/beneficios/:id", actualizarBeneficio);
router.delete("/beneficios/:id", eliminarBeneficio);

// Visitas
router.get("/visitas", listarVisitas);
router.post("/visitas", registrarVisita);
router.delete("/visitas/:id", eliminarVisita);

// Canjes
router.get("/canjes", listarCanjes);
router.post("/canjes", crearCanje);
router.put("/canjes/:id/usar", usarCanje);
router.put("/canjes/:id/cancelar", cancelarCanje);
router.put("/canjes/:id/reactivar", reactivarCanje);
router.delete("/canjes/:id", eliminarCanje);

// Citas
router.get("/citas", listarCitas);
router.post("/citas", crearCita);
router.put("/citas/:id", actualizarEstadoCita);
router.delete("/citas/:id", eliminarCita);
router.get("/bloques", listarBloques);
router.put("/bloques/:id/toggle", toggleBloque);
router.get("/disponibilidad", disponibilidad);

export default router;
