import prisma from "../lib/prisma.js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { fmtFecha } from "../lib/fechaUTC.js";

async function llamarGemini(prompt, intentos = 3) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  for (let i = 0; i < intentos; i++) {
    try {
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (err) {
      const es503 = err.message?.includes("503") || err.message?.includes("Service Unavailable");
      if (es503 && i < intentos - 1) {
        await new Promise((r) => setTimeout(r, 3000 * (i + 1)));
        continue;
      }
      throw err;
    }
  }
}

export async function obtenerRecomendaciones(req, res) {
  try {
    const clienta_id = req.user.id;

    const [clienta, visitas, servicios] = await Promise.all([
      prisma.usuario.findUnique({
        where: { id: clienta_id },
        select: { nombre: true, puntos: true },
      }),
      prisma.visita.findMany({
        where: { clienta_id },
        include: {
          detalles_visita: {
            include: { servicio: { select: { nombre: true, precio: true } } },
          },
        },
        orderBy: { fecha: "desc" },
        take: 10,
      }),
      prisma.servicio.findMany({
        where: { activo: true },
        select: { nombre: true, descripcion: true, precio: true, duracion_minutos: true },
      }),
    ]);

    if (visitas.length === 0) {
      return res.json({
        recomendacion: {
          id: null,
          contenido:
            "¡Hola! Aún no tienes visitas registradas. Agenda tu primera cita y pronto tendrás recomendaciones hechas especialmente para ti.",
          servicios_sugeridos: null,
          created_at: new Date(),
        },
        historial: [],
      });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "tu_api_key_aqui") {
      return res.status(500).json({ error: "GEMINI_API_KEY no configurada en el servidor." });
    }

    const historialTexto = visitas
      .map((v) => {
        const nombres = v.detalles_visita.map((d) => d.servicio.nombre).join(", ");
        const fecha = fmtFecha(v.fecha, { day: "2-digit", month: "short", year: "numeric" });
        return `- ${fecha}: ${nombres} (Q${v.total_pagado})`;
      })
      .join("\n");

    const serviciosTexto = servicios
      .map(
        (sv) =>
          `- ${sv.nombre}${sv.descripcion ? ": " + sv.descripcion : ""} | Q${sv.precio} | ${sv.duracion_minutos} min`
      )
      .join("\n");

    const prompt = `Eres la asesora de belleza del salón Kristaly B&D en Guatemala. Con base en el historial de la clienta, escríbele un mensaje corto, cálido y directo, como si fuera tu amiga.

Clienta: ${clienta.nombre}
Puntos acumulados: ${clienta.puntos}

Historial de visitas:
${historialTexto}

Servicios disponibles:
${serviciosTexto}

Escribe máximo 3 oraciones: salúdala por su nombre, sugiere 1 o 2 servicios del catálogo que le vendrían bien según su historial, y termina con una frase motivadora. Sin listas, sin análisis, sin tips de cuidado. Máximo 60 palabras. Tono cercano y entusiasta.`;

    const contenido = await llamarGemini(prompt);

    const serviciosSugeridos = servicios
      .filter((sv) => contenido.toLowerCase().includes(sv.nombre.toLowerCase()))
      .map((sv) => sv.nombre)
      .join(", ");

    const recomendacion = await prisma.recomendacionIA.create({
      data: { clienta_id, contenido, servicios_sugeridos: serviciosSugeridos || null },
    });

    const historial = await prisma.recomendacionIA.findMany({
      where: { clienta_id },
      orderBy: { created_at: "desc" },
      take: 5,
    });

    res.json({ recomendacion, historial });
  } catch (err) {
    const es503 = err.message?.includes("503") || err.message?.includes("Service Unavailable");
    if (es503) {
      return res.status(503).json({ error: "El servicio de IA está con alta demanda. Intenta de nuevo en unos segundos." });
    }
    const es429 = err.message?.includes("429") || err.message?.includes("quota");
    if (es429) {
      return res.status(429).json({ error: "Se alcanzó el límite de la API. Intenta más tarde." });
    }
    console.error("Error recomendaciones:", err.message);
    res.status(500).json({ error: "Error al generar recomendaciones." });
  }
}

export async function misRecomendaciones(req, res) {
  const clienta_id = req.user.id;

  const recomendaciones = await prisma.recomendacionIA.findMany({
    where: { clienta_id },
    orderBy: { created_at: "desc" },
    take: 10,
  });

  res.json({ recomendaciones });
}
