import prisma from "../lib/prisma.js";
import { notificarTodasClientas } from "../lib/notif.js";

export async function listarBeneficios(req, res) {
  const beneficios = await prisma.beneficio.findMany({ orderBy: { puntos_requeridos: "asc" } });
  res.json(beneficios);
}

export async function crearBeneficio(req, res) {
  const { nombre, descripcion, puntos_requeridos } = req.body;
  if (!nombre || !puntos_requeridos)
    return res.status(400).json({ error: "Nombre y puntos requeridos son obligatorios" });
  const beneficio = await prisma.beneficio.create({ data: { nombre, descripcion, puntos_requeridos: Number(puntos_requeridos) } });

  await notificarTodasClientas(
    "¡Nuevo beneficio disponible!",
    `Ya puedes canjear "${nombre}" por solo ${puntos_requeridos} puntos. ¡Revisa tu catálogo de beneficios!`,
    "BENEFICIO"
  );

  res.status(201).json(beneficio);
}

export async function actualizarBeneficio(req, res) {
  const { id } = req.params;
  const { nombre, descripcion, puntos_requeridos, activo } = req.body;
  const beneficio = await prisma.beneficio.update({
    where: { id: Number(id) },
    data: { nombre, descripcion, puntos_requeridos: puntos_requeridos !== undefined ? Number(puntos_requeridos) : undefined, activo },
  });
  res.json(beneficio);
}

export async function eliminarBeneficio(req, res) {
  const { id } = req.params;
  try {
    await prisma.beneficio.delete({ where: { id: Number(id) } });
    res.json({ ok: true });
  } catch {
    res.status(400).json({ error: "No se puede eliminar: el beneficio tiene canjes asociados." });
  }
}
