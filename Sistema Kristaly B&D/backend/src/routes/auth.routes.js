import { Router } from "express";
import { login, perfil } from "../controllers/auth.controller.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.post("/login", login);
router.get("/perfil", authMiddleware, perfil);

export default router;
