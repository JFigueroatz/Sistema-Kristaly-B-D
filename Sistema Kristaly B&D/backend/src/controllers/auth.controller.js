import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";

export async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email y contraseña son requeridos" });
  }

  const usuario = await prisma.usuario.findUnique({ where: { email } });

  if (!usuario || !usuario.activo) {
    return res.status(401).json({ error: "Credenciales inválidas" });
  }

  const passwordOk = await bcrypt.compare(password, usuario.password);
  if (!passwordOk) {
    return res.status(401).json({ error: "Credenciales inválidas" });
  }

  const token = jwt.sign(
    { id: usuario.id, email: usuario.email, rol: usuario.rol, nombre: usuario.nombre },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({
    token,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      puntos: usuario.puntos,
    },
  });
}

export async function perfil(req, res) {
  const usuario = await prisma.usuario.findUnique({
    where: { id: req.user.id },
    select: { id: true, nombre: true, email: true, rol: true, puntos: true, telefono: true, fecha_nacimiento: true, password_cambiada: true },
  });
  if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });
  res.json(usuario);
}

export async function actualizarPerfil(req, res) {
  const { nombre, telefono } = req.body;
  const usuario = await prisma.usuario.update({
    where: { id: req.user.id },
    data: { nombre, telefono },
    select: { id: true, nombre: true, email: true, telefono: true },
  });
  res.json(usuario);
}

export async function cambiarPassword(req, res) {
  const { actual, nueva } = req.body;
  if (!actual || !nueva) return res.status(400).json({ error: "Se requieren contraseña actual y nueva" });
  if (nueva.length < 6) return res.status(400).json({ error: "La nueva contraseña debe tener al menos 6 caracteres" });

  const usuario = await prisma.usuario.findUnique({ where: { id: req.user.id } });

  if (usuario.rol === "CLIENTA" && usuario.password_cambiada) {
    return res.status(403).json({ error: "Ya cambiaste tu contraseña. Contacta a la administradora para generar una nueva." });
  }

  const ok = await bcrypt.compare(actual, usuario.password);
  if (!ok) return res.status(400).json({ error: "La contraseña actual es incorrecta" });

  const hashed = await bcrypt.hash(nueva, 10);
  const data = { password: hashed };
  if (usuario.rol === "CLIENTA") data.password_cambiada = true;

  await prisma.usuario.update({ where: { id: req.user.id }, data });
  res.json({ ok: true });
}
