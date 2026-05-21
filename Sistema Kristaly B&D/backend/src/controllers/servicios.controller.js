import prisma from "../lib/prisma.js";
import { notificarTodasClientas } from "../lib/notif.js";

export async function listarServicios(req, res) {
  const servicios = await prisma.servicio.findMany({ orderBy: { nombre: "asc" } });
  res.json(servicios);
}

export async function crearServicio(req, res) {
  const { nombre, descripcion, precio, duracion_minutos } = req.body;
  if (!nombre || !precio || !duracion_minutos)
    return res.status(400).json({ error: "Nombre, precio y duración son requeridos" });
  const servicio = await prisma.servicio.create({ data: { nombre, descripcion, precio: Number(precio), duracion_minutos: Number(duracion_minutos) } });

  await notificarTodasClientas(
    "¡Nuevo servicio disponible!",
    `Ahora ofrecemos "${nombre}"${descripcion ? ": " + descripcion : ""}. ¡Agenda tu cita y pruébalo!`,
    "GENERAL"
  );

  res.status(201).json(servicio);
}

export async function actualizarServicio(req, res) {
  const { id } = req.params;
  const { nombre, descripcion, precio, duracion_minutos, activo } = req.body;
  const servicio = await prisma.servicio.update({
    where: { id: Number(id) },
    data: { nombre, descripcion, precio: precio !== undefined ? Number(precio) : undefined, duracion_minutos: duracion_minutos !== undefined ? Number(duracion_minutos) : undefined, activo },
  });
  res.json(servicio);
}

export async function eliminarServicio(req, res) {
  const { id } = req.params;
  try {
    await prisma.servicio.delete({ where: { id: Number(id) } });
    res.json({ ok: true });
  } catch {
    res.status(400).json({ error: "No se puede eliminar: el servicio tiene registros de visitas asociados." });
  }
}
