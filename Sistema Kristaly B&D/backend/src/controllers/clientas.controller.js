import prisma from "../lib/prisma.js";
import bcrypt from "bcrypt";

export async function listarClientas(req, res) {
  const { filtro } = req.query;
  let where = { rol: "CLIENTA" };
  if (filtro === "activas") where.activo = true;
  if (filtro === "inactivas") where.activo = false;

  const clientas = await prisma.usuario.findMany({
    where,
    select: {
      id: true, nombre: true, email: true, telefono: true,
      puntos: true, activo: true, created_at: true, fecha_nacimiento: true,
      _count: { select: { visitas: true } },
    },
    orderBy: { created_at: "desc" },
  });
  res.json(clientas);
}

export async function crearClienta(req, res) {
  const { nombre, email, password, telefono, fecha_nacimiento } = req.body;
  if (!nombre || !email || !password)
    return res.status(400).json({ error: "Nombre, email y contraseña son requeridos" });

  const existe = await prisma.usuario.findUnique({ where: { email } });
  if (existe) return res.status(400).json({ error: "El email ya está registrado" });

  const hashed = await bcrypt.hash(password, 10);
  const clienta = await prisma.usuario.create({
    data: { nombre, email, password: hashed, telefono, fecha_nacimiento: fecha_nacimiento ? new Date(fecha_nacimiento) : null, rol: "CLIENTA" },
    select: { id: true, nombre: true, email: true, telefono: true, puntos: true, activo: true, created_at: true },
  });
  res.status(201).json(clienta);
}

export async function actualizarClienta(req, res) {
  const { id } = req.params;
  const { nombre, telefono, fecha_nacimiento, activo, password } = req.body;
  const data = { nombre, telefono, fecha_nacimiento: fecha_nacimiento ? new Date(fecha_nacimiento) : undefined, activo };
  if (password && password.trim().length >= 6) {
    data.password = await bcrypt.hash(password, 10);
    data.password_cambiada = false;
  }
  const clienta = await prisma.usuario.update({
    where: { id: Number(id) },
    data,
    select: { id: true, nombre: true, email: true, telefono: true, puntos: true, activo: true },
  });
  res.json(clienta);
}

export async function eliminarClienta(req, res) {
  const { id } = req.params;
  const uid = Number(id);

  await prisma.$transaction(async (tx) => {
    // 1. Detalles de visita
    const visitas = await tx.visita.findMany({ where: { clienta_id: uid }, select: { id: true } });
    const visitaIds = visitas.map((v) => v.id);
    if (visitaIds.length) {
      await tx.detalleVisita.deleteMany({ where: { visita_id: { in: visitaIds } } });
    }

    // 2. Visitas (desvinculan la cita antes de borrar)
    await tx.visita.deleteMany({ where: { clienta_id: uid } });

    // 3. Citas
    await tx.cita.deleteMany({ where: { clienta_id: uid } });

    // 4. Canjes, notificaciones, recomendaciones
    await tx.canje.deleteMany({ where: { clienta_id: uid } });
    await tx.notificacion.deleteMany({ where: { clienta_id: uid } });
    await tx.recomendacionIA.deleteMany({ where: { clienta_id: uid } });

    // 5. Usuario
    await tx.usuario.delete({ where: { id: uid } });
  });

  res.json({ ok: true });
}
