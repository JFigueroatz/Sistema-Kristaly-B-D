import prisma from "../lib/prisma.js";

export async function statsAdmin(req, res) {
  const ahora = new Date();
  const inicioMes = new Date(Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth(), 1));
  const [
    visitasMesCount,
    ingresosAgg,
    citasPendientes,
    clientasUnicas,
    visitasMesRaw,
    serviciosPopularesRaw,
    estadosCitasRaw,
  ] = await Promise.all([
    prisma.visita.count({ where: { fecha: { gte: inicioMes } } }),
    prisma.visita.aggregate({ _sum: { total_pagado: true }, where: { fecha: { gte: inicioMes } } }),
    prisma.cita.count({ where: { estado: { in: ["PENDIENTE", "CONFIRMADA"] } } }),
    prisma.usuario.count({ where: { rol: "CLIENTA", activo: true } }),
    prisma.visita.findMany({
      where: { fecha: { gte: inicioMes } },
      select: { fecha: true, total_pagado: true },
    }),
    prisma.detalleVisita.groupBy({
      by: ["servicio_id"],
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 5,
    }),
    prisma.cita.groupBy({ by: ["estado"], _count: { id: true } }),
  ]);

  // Datos diarios del mes actual (del día 1 hasta hoy)
  const porDia = Array.from({ length: ahora.getUTCDate() }, (_, i) => ({
    dia: `${i + 1}`, visitas: 0, ingresos: 0,
  }));
  for (const v of visitasMesRaw) {
    const idx = new Date(v.fecha).getUTCDate() - 1;
    if (idx >= 0 && idx < porDia.length) {
      porDia[idx].visitas++;
      porDia[idx].ingresos = +(porDia[idx].ingresos + Number(v.total_pagado)).toFixed(2);
    }
  }

  // Nombres de servicios populares
  const servicioIds = serviciosPopularesRaw.map((s) => s.servicio_id);
  const serviciosNombres = await prisma.servicio.findMany({
    where: { id: { in: servicioIds } },
    select: { id: true, nombre: true },
  });
  const serviciosPopulares = serviciosPopularesRaw.map((s) => ({
    nombre: serviciosNombres.find((sv) => sv.id === s.servicio_id)?.nombre ?? "Otro",
    cantidad: s._count.id,
  }));

  // Top 5 clientas por visitas
  const topClientasRaw = await prisma.visita.groupBy({
    by: ["clienta_id"],
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
    take: 5,
  });
  const clientaIds = topClientasRaw.map((c) => c.clienta_id);
  const clientasInfo = await prisma.usuario.findMany({
    where: { id: { in: clientaIds } },
    select: { id: true, nombre: true },
  });
  const topClientas = topClientasRaw.map((c) => ({
    nombre: clientasInfo.find((ci) => ci.id === c.clienta_id)?.nombre ?? "Clienta",
    visitas: c._count.id,
  }));

  res.json({
    kpis: {
      visitasMes: visitasMesCount,
      ingresosMes: Number(ingresosAgg._sum.total_pagado ?? 0),
      citasPendientes,
      clientasActivas: clientasUnicas,
    },
    porDia,
    serviciosPopulares,
    estadosCitas: estadosCitasRaw.map((e) => ({ estado: e.estado, cantidad: e._count.id })),
    topClientas,
  });
}

export async function statsCliente(req, res) {
  const clienta_id = req.user.id;
  const ahora2 = new Date();
  const hoy = new Date(Date.UTC(ahora2.getUTCFullYear(), ahora2.getUTCMonth(), ahora2.getUTCDate()));

  const [clienta, proximaCita, totalVisitas, ultimaVisita] = await Promise.all([
    prisma.usuario.findUnique({
      where: { id: clienta_id },
      select: { nombre: true, puntos: true },
    }),
    prisma.cita.findFirst({
      where: { clienta_id, estado: { in: ["PENDIENTE", "CONFIRMADA"] }, fecha: { gte: hoy } },
      orderBy: { fecha: "asc" },
      include: { bloque: { select: { nombre: true, hora_inicio: true, hora_fin: true } } },
    }),
    prisma.visita.count({ where: { clienta_id } }),
    prisma.visita.findFirst({
      where: { clienta_id },
      orderBy: { fecha: "desc" },
      include: {
        detalles_visita: { include: { servicio: { select: { nombre: true } } } },
      },
    }),
  ]);

  res.json({ clienta, proximaCita, totalVisitas, ultimaVisita });
}
