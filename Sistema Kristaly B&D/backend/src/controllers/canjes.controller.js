import prisma from "../lib/prisma.js";
import { randomBytes } from "crypto";
import { notificar, notificarAdmins } from "../lib/notif.js";

function generarCodigo() {
  return randomBytes(4).toString("hex").toUpperCase(); // ej: "A3F2B1C4"
}

export async function listarCanjes(req, res) {
  const canjes = await prisma.canje.findMany({
    include: {
      clienta: { select: { id: true, nombre: true, email: true } },
      beneficio: { select: { id: true, nombre: true, puntos_requeridos: true } },
    },
    orderBy: { created_at: "desc" },
  });
  res.json(canjes);
}

export async function crearCanje(req, res) {
  const { clienta_id, beneficio_id } = req.body;

  if (!clienta_id || !beneficio_id)
    return res.status(400).json({ error: "clienta_id y beneficio_id son requeridos" });

  const [clienta, beneficio] = await Promise.all([
    prisma.usuario.findUnique({ where: { id: Number(clienta_id) } }),
    prisma.beneficio.findUnique({ where: { id: Number(beneficio_id) } }),
  ]);

  if (!clienta) return res.status(404).json({ error: "Clienta no encontrada" });
  if (!beneficio || !beneficio.activo)
    return res.status(404).json({ error: "Beneficio no encontrado o inactivo" });
  if (clienta.puntos < beneficio.puntos_requeridos)
    return res.status(400).json({ error: `Puntos insuficientes. Necesita ${beneficio.puntos_requeridos}, tiene ${clienta.puntos}` });

  const expiracion = new Date();
  expiracion.setDate(expiracion.getDate() + 30); // 30 días para usar el canje

  const canje = await prisma.$transaction(async (tx) => {
    const c = await tx.canje.create({
      data: {
        clienta_id: Number(clienta_id),
        beneficio_id: Number(beneficio_id),
        codigo: generarCodigo(),
        fecha_expiracion: expiracion,
      },
      include: {
        clienta: { select: { id: true, nombre: true } },
        beneficio: { select: { nombre: true, puntos_requeridos: true } },
      },
    });

    await tx.usuario.update({
      where: { id: Number(clienta_id) },
      data: { puntos: { decrement: beneficio.puntos_requeridos } },
    });

    return c;
  });

  await notificar(
    Number(clienta_id),
    "¡Canje creado!",
    `Se generó un canje de "${canje.beneficio.nombre}" con código ${canje.codigo}. Válido por 30 días.`,
    "BENEFICIO"
  );

  res.status(201).json(canje);
}

export async function usarCanje(req, res) {
  const { id } = req.params;

  const canje = await prisma.canje.findUnique({ where: { id: Number(id) } });
  if (!canje) return res.status(404).json({ error: "Canje no encontrado" });
  if (canje.estado !== "PENDIENTE")
    return res.status(400).json({ error: `El canje ya está en estado ${canje.estado}` });
  if (new Date() > canje.fecha_expiracion)
    return res.status(400).json({ error: "El canje ha expirado" });

  const actualizado = await prisma.canje.update({
    where: { id: Number(id) },
    data: { estado: "USADO", fecha_canje: new Date() },
    include: {
      clienta: { select: { nombre: true } },
      beneficio: { select: { nombre: true } },
    },
  });

  await notificar(
    actualizado.clienta_id,
    "Beneficio canjeado",
    `Tu beneficio "${actualizado.beneficio.nombre}" fue marcado como usado. ¡Esperamos que lo hayas disfrutado!`,
    "BENEFICIO"
  );

  res.json(actualizado);
}

export async function reactivarCanje(req, res) {
  const { id } = req.params;

  const canje = await prisma.canje.findUnique({ where: { id: Number(id) } });
  if (!canje) return res.status(404).json({ error: "Canje no encontrado" });
  if (canje.estado !== "EXPIRADO")
    return res.status(400).json({ error: "Solo se pueden reactivar canjes EXPIRADOS" });

  const nuevaExpiracion = new Date();
  nuevaExpiracion.setDate(nuevaExpiracion.getDate() + 15);

  const actualizado = await prisma.canje.update({
    where: { id: Number(id) },
    data: { estado: "PENDIENTE", fecha_expiracion: nuevaExpiracion },
    include: {
      clienta: { select: { nombre: true } },
      beneficio: { select: { nombre: true } },
    },
  });

  await notificar(
    canje.clienta_id,
    "Tu canje fue reactivado",
    `Tu canje de "${actualizado.beneficio.nombre}" (código ${canje.codigo}) fue reactivado por 15 días más.`,
    "BENEFICIO"
  );

  res.json({ ...actualizado, dias_extendidos: 15 });
}

export async function eliminarCanje(req, res) {
  const { id } = req.params;

  const canje = await prisma.canje.findUnique({ where: { id: Number(id) } });
  if (!canje) return res.status(404).json({ error: "Canje no encontrado" });
  if (canje.estado === "PENDIENTE")
    return res.status(400).json({ error: "No puedes eliminar un canje PENDIENTE. Cancélalo primero." });

  await prisma.canje.delete({ where: { id: Number(id) } });
  res.json({ ok: true });
}

export async function cancelarCanje(req, res) {
  const { id } = req.params;

  const canje = await prisma.canje.findUnique({
    where: { id: Number(id) },
    include: { beneficio: true },
  });
  if (!canje) return res.status(404).json({ error: "Canje no encontrado" });
  if (canje.estado !== "PENDIENTE")
    return res.status(400).json({ error: "Solo se pueden cancelar canjes PENDIENTES" });

  await prisma.$transaction(async (tx) => {
    await tx.canje.update({
      where: { id: Number(id) },
      data: { estado: "EXPIRADO" },
    });
    await tx.usuario.update({
      where: { id: canje.clienta_id },
      data: { puntos: { increment: canje.beneficio.puntos_requeridos } },
    });
  });

  await notificar(
    canje.clienta_id,
    "Canje cancelado — puntos devueltos",
    `Tu canje de "${canje.beneficio.nombre}" fue cancelado. Se devolvieron ${canje.beneficio.puntos_requeridos} puntos a tu saldo.`,
    "BENEFICIO"
  );

  res.json({ ok: true, puntos_devueltos: canje.beneficio.puntos_requeridos });
}
