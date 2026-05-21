import prisma from "../lib/prisma.js";

export async function listarDiasCerrados(req, res) {
  const dias = await prisma.diaCerrado.findMany({ orderBy: { fecha: "asc" } });
  res.json(dias);
}

export async function crearDiaCerrado(req, res) {
  const { fecha, label } = req.body;
  if (!fecha || !label) return res.status(400).json({ error: "Fecha y etiqueta son requeridas" });
  const dia = await prisma.diaCerrado.create({ data: { fecha: new Date(fecha), label } });
  res.status(201).json(dia);
}

export async function eliminarDiaCerrado(req, res) {
  const { id } = req.params;
  await prisma.diaCerrado.delete({ where: { id: Number(id) } });
  res.json({ ok: true });
}
