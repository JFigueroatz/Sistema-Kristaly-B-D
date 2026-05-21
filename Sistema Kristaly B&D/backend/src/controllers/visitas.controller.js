import prisma from "../lib/prisma.js";
import { notificar } from "../lib/notif.js";
import { getValor } from "./configuracion.controller.js";
import { fmtFecha } from "../lib/fechaUTC.js";

export async function listarVisitas(req, res) {
  const visitas = await prisma.visita.findMany({
    include: {
      clienta: { select: { id: true, nombre: true, email: true } },
      detalles_visita: {
        include: { servicio: { select: { id: true, nombre: true, precio: true } } },
      },
    },
    orderBy: { fecha: "desc" },
  });
  res.json(visitas);
}

export async function registrarVisita(req, res) {
  const { clienta_id, servicio_ids, fecha } = req.body;

  if (!clienta_id || !servicio_ids?.length || !fecha)
    return res.status(400).json({ error: "clienta_id, servicio_ids y fecha son requeridos" });

  const clienta = await prisma.usuario.findUnique({ where: { id: Number(clienta_id) } });
  if (!clienta) return res.status(404).json({ error: "Clienta no encontrada" });

  const servicios = await prisma.servicio.findMany({
    where: { id: { in: servicio_ids.map(Number) }, activo: true },
  });
  if (servicios.length !== servicio_ids.length)
    return res.status(400).json({ error: "Uno o más servicios no existen o están inactivos" });

  const total = servicios.reduce((sum, s) => sum + Number(s.precio), 0);
  const quetzalesPorPunto = Number(await getValor("quetzales_por_punto"));
  const puntos_ganados = Math.floor(total / quetzalesPorPunto);

  const visita = await prisma.$transaction(async (tx) => {
    const v = await tx.visita.create({
      data: {
        clienta_id: Number(clienta_id),
        fecha: new Date(fecha),
        total_pagado: total,
        puntos_ganados,
        detalles_visita: {
          create: servicios.map((s) => ({ servicio_id: s.id, precio: s.precio })),
        },
      },
      include: {
        clienta: { select: { id: true, nombre: true, email: true } },
        detalles_visita: { include: { servicio: true } },
      },
    });

    await tx.usuario.update({
      where: { id: Number(clienta_id) },
      data: { puntos: { increment: puntos_ganados } },
    });

    return v;
  });

  const usuarioActualizado = await prisma.usuario.findUnique({
    where: { id: Number(clienta_id) },
    select: { puntos: true },
  });
  const puntosNuevos = usuarioActualizado?.puntos ?? puntos_ganados;

  const fechaFmt = fmtFecha(fecha, { day: "2-digit", month: "long" });
  await notificar(
    Number(clienta_id),
    `¡Ganaste ${puntos_ganados} puntos!`,
    `Por tu visita del ${fechaFmt} acumulaste +${puntos_ganados} puntos. Tu saldo total es ${puntosNuevos} pts.`,
    "PUNTOS"
  );

  res.status(201).json(visita);
}

export async function eliminarVisita(req, res) {
  const { id } = req.params;

  const visita = await prisma.visita.findUnique({ where: { id: Number(id) } });
  if (!visita) return res.status(404).json({ error: "Visita no encontrada" });

  await prisma.$transaction(async (tx) => {
    await tx.detalleVisita.deleteMany({ where: { visita_id: Number(id) } });
    await tx.visita.delete({ where: { id: Number(id) } });
    await tx.usuario.update({
      where: { id: visita.clienta_id },
      data: { puntos: { decrement: visita.puntos_ganados } },
    });
  });

  res.json({ ok: true });
}
