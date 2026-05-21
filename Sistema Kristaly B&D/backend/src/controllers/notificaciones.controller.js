import prisma from "../lib/prisma.js";
import { addSSEClient, removeSSEClient, pushToUser } from "../lib/sse.js";

export async function listarNotificaciones(req, res) {
  const clienta_id = req.user.id;

  const notificaciones = await prisma.notificacion.findMany({
    where: { clienta_id },
    orderBy: { created_at: "desc" },
    take: 50,
  });

  const no_leidas = notificaciones.filter((n) => !n.leida).length;

  res.json({ notificaciones, no_leidas });
}

export async function marcarLeida(req, res) {
  const clienta_id = req.user.id;
  const { id } = req.params;

  const notificacion = await prisma.notificacion.findFirst({
    where: { id: Number(id), clienta_id },
  });

  if (!notificacion)
    return res.status(404).json({ error: "Notificación no encontrada" });

  await prisma.notificacion.update({
    where: { id: Number(id) },
    data: { leida: true },
  });

  const no_leidas = await prisma.notificacion.count({ where: { clienta_id, leida: false } });
  pushToUser(clienta_id, { no_leidas });

  res.json({ ok: true });
}

export async function streamNotificaciones(req, res) {
  const clienta_id = req.user.id;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const no_leidas = await prisma.notificacion.count({
    where: { clienta_id, leida: false },
  });
  res.write(`data: ${JSON.stringify({ no_leidas })}\n\n`);

  addSSEClient(clienta_id, res);

  const keepAlive = setInterval(() => res.write(": ping\n\n"), 25000);

  req.on("close", () => {
    clearInterval(keepAlive);
    removeSSEClient(clienta_id, res);
  });
}

export async function marcarTodasLeidas(req, res) {
  const clienta_id = req.user.id;

  await prisma.notificacion.updateMany({
    where: { clienta_id, leida: false },
    data: { leida: true },
  });

  pushToUser(clienta_id, { no_leidas: 0 });

  res.json({ ok: true });
}
