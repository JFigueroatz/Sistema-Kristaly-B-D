import jwt from "jsonwebtoken";

export function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1] || req.query.token;
  if (!token) return res.status(401).json({ error: "Token requerido" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Token inválido o expirado" });
  }
}

export function sseAuth(req, res, next) {
  const token = req.query.token || req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).end();
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).end();
  }
}

export function soloAdmin(req, res, next) {
  if (req.user?.rol !== "ADMIN") {
    return res.status(403).json({ error: "Acceso solo para administrador" });
  }
  next();
}
