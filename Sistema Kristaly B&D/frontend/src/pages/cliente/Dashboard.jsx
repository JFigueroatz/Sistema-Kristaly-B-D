import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Calendar, Star, Sparkles, ClipboardList, PlusCircle, Clock } from "lucide-react";
import ClienteLayout from "../../components/ClienteLayout";
import api from "../../lib/api";
import { parseFechaISO } from "../../lib/dates";

const s = {
  page: { minHeight: "100vh", backgroundColor: "#FCF9F8", fontFamily: "'Plus Jakarta Sans', sans-serif", padding: "32px 24px" },
  maxW: { maxWidth: "720px", margin: "0 auto" },
  heroCard: {
    background: "linear-gradient(135deg, #685681 0%, #B8A4D4 100%)",
    borderRadius: "20px", padding: "32px", color: "#fff",
    marginBottom: "28px", position: "relative", overflow: "hidden",
  },
  heroBg: { position: "absolute", right: "-15px", top: "-15px", opacity: 0.07, fontSize: "9rem", userSelect: "none" },
  heroLabel: { fontSize: "0.85rem", opacity: 0.85, marginBottom: "6px" },
  heroNombre: { fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1.15 },
  heroSub: { fontSize: "0.875rem", opacity: 0.85, marginTop: "8px" },
  statsRow: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px", marginBottom: "28px" },
  statCard: { backgroundColor: "#fff", borderRadius: "14px", padding: "18px 16px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)", border: "1.5px solid #f0eded", textAlign: "center" },
  statIcon: (bg) => ({
    width: "38px", height: "38px", borderRadius: "10px", backgroundColor: bg,
    display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px",
  }),
  statValue: { fontFamily: "'Playfair Display', serif", fontSize: "1.6rem", fontWeight: 700, color: "#1b1c1c" },
  statLabel: { fontSize: "0.72rem", color: "#7b757e", marginTop: "2px" },
  sectionTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.15rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "14px" },
  citaCard: {
    backgroundColor: "#fff", borderRadius: "14px", padding: "18px 20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)", border: "1.5px solid #e8e0f0",
    display: "flex", alignItems: "center", gap: "14px", marginBottom: "28px",
  },
  citaIconWrap: {
    width: "46px", height: "46px", borderRadius: "12px",
    background: "linear-gradient(135deg, #B8A4D4, #F4C4D8)",
    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  citaFecha: { fontWeight: 700, fontSize: "0.95rem", color: "#1b1c1c" },
  citaHora: { fontSize: "0.8rem", color: "#7b757e", marginTop: "2px", display: "flex", alignItems: "center", gap: "4px" },
  citaBadge: (estado) => ({
    fontSize: "0.7rem", fontWeight: 700, padding: "3px 10px", borderRadius: "20px",
    backgroundColor: estado === "CONFIRMADA" ? "#dbeafe" : "#fef3c7",
    color: estado === "CONFIRMADA" ? "#1d4ed8" : "#92400e",
    marginLeft: "auto", flexShrink: 0,
  }),
  noCitaCard: {
    backgroundColor: "#fff", borderRadius: "14px", padding: "20px",
    border: "1.5px dashed #d8ceec", textAlign: "center", marginBottom: "28px",
  },
  noCitaText: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "12px" },
  agendarBtn: {
    display: "inline-flex", alignItems: "center", gap: "6px",
    padding: "10px 20px", borderRadius: "10px", border: "none",
    background: "linear-gradient(to right, #685681, #B8A4D4)",
    color: "#fff", fontWeight: 600, fontSize: "0.85rem",
    cursor: "pointer", textDecoration: "none",
  },
  accionesGrid: { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "14px", marginBottom: "28px" },
  accionCard: (color, bg) => ({
    backgroundColor: "#fff", borderRadius: "14px", padding: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)", border: `1.5px solid ${bg}`,
    display: "flex", alignItems: "center", gap: "14px",
    textDecoration: "none", transition: "transform 0.15s",
    cursor: "pointer",
  }),
  accionIconWrap: (bg) => ({
    width: "44px", height: "44px", borderRadius: "12px", backgroundColor: bg,
    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
  }),
  accionLabel: { fontWeight: 700, fontSize: "0.9rem", color: "#1b1c1c" },
  accionDesc: { fontSize: "0.75rem", color: "#7b757e", marginTop: "2px" },
  ultimaVisitaCard: {
    backgroundColor: "#fff", borderRadius: "14px", padding: "18px 20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)", border: "1.5px solid #f0eded",
    display: "flex", alignItems: "center", gap: "14px",
  },
};

const ACCIONES = [
  { label: "Agendar cita", desc: "Reserva tu próxima visita", path: "/cliente/agendar", icon: PlusCircle, color: "#685681", bg: "#f3f0f8" },
  { label: "Mis citas", desc: "Próximas y pasadas", path: "/cliente/mis-citas", icon: Calendar, color: "#2563eb", bg: "#dbeafe" },
  { label: "Mis puntos", desc: "Saldo y beneficios", path: "/cliente/puntos", icon: Star, color: "#d97706", bg: "#fef3c7" },
  { label: "Recomendaciones IA", desc: "Personalizadas para ti", path: "/cliente/recomendaciones", icon: Sparkles, color: "#059669", bg: "#dcfce7" },
];

function saludo() {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 18) return "Buenas tardes";
  return "Buenas noches";
}

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/cliente/dashboard").then(({ data: d }) => setData(d));
  }, []);

  if (!data) return (
    <div style={{ ...s.page, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: "#7b757e" }}>Cargando...</p>
    </div>
  );

  const { clienta, proximaCita, totalVisitas, ultimaVisita } = data;

  return (
    <ClienteLayout>
      <div style={s.maxW}>

          {/* Hero */}
          <div style={s.heroCard}>
            <div style={s.heroBg}>✦</div>
            <div style={s.heroLabel}>{saludo()},</div>
            <div style={s.heroNombre}>{clienta?.nombre?.split(" ")[0]}</div>
            <div style={s.heroSub}>Bienvenida de vuelta a Kristaly B&D</div>
          </div>

          {/* Stats */}
          <div style={s.statsRow}>
            <div style={s.statCard}>
              <div style={s.statIcon("#f3f0f8")}><Star size={18} color="#685681" fill="#685681" /></div>
              <div style={s.statValue}>{clienta?.puntos ?? 0}</div>
              <div style={s.statLabel}>Puntos acumulados</div>
            </div>
            <div style={s.statCard}>
              <div style={s.statIcon("#dbeafe")}><ClipboardList size={18} color="#2563eb" /></div>
              <div style={s.statValue}>{totalVisitas}</div>
              <div style={s.statLabel}>Visitas totales</div>
            </div>
            <div style={s.statCard}>
              <div style={s.statIcon("#dcfce7")}><Calendar size={18} color="#059669" /></div>
              <div style={s.statValue}>{proximaCita ? "1" : "0"}</div>
              <div style={s.statLabel}>Cita próxima</div>
            </div>
          </div>

          {/* Próxima cita */}
          <div style={s.sectionTitle}>Próxima cita</div>
          {proximaCita ? (
            <div style={s.citaCard}>
              <div style={s.citaIconWrap}><Calendar size={22} color="#fff" /></div>
              <div style={{ flex: 1 }}>
                <div style={s.citaFecha}>
                  {parseFechaISO(proximaCita.fecha).toLocaleDateString("es-GT", { weekday: "long", day: "numeric", month: "long" })}
                </div>
                <div style={s.citaHora}>
                  <Clock size={12} />
                  {proximaCita.bloque?.nombre}
                </div>
              </div>
              <div style={s.citaBadge(proximaCita.estado)}>{proximaCita.estado}</div>
            </div>
          ) : (
            <div style={s.noCitaCard}>
              <p style={s.noCitaText}>No tienes citas próximas. ¡Agéndala ahora!</p>
              <Link to="/cliente/agendar" style={s.agendarBtn}>
                <PlusCircle size={15} />
                Agendar cita
              </Link>
            </div>
          )}

          {/* Acciones rápidas */}
          <div style={s.sectionTitle}>Acciones rápidas</div>
          <div style={s.accionesGrid}>
            {ACCIONES.map(({ label, desc, path, icon: Icon, color, bg }) => (
              <Link key={path} to={path} style={s.accionCard(color, bg)}>
                <div style={s.accionIconWrap(bg)}><Icon size={20} color={color} /></div>
                <div>
                  <div style={s.accionLabel}>{label}</div>
                  <div style={s.accionDesc}>{desc}</div>
                </div>
              </Link>
            ))}
          </div>

          {/* Última visita */}
          {ultimaVisita && (
            <>
              <div style={s.sectionTitle}>Última visita</div>
              <div style={s.ultimaVisitaCard}>
                <div style={s.statIcon("#f3f0f8")}><ClipboardList size={18} color="#685681" /></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: "0.9rem", color: "#1b1c1c" }}>
                    {ultimaVisita.detalles_visita.map((d) => d.servicio.nombre).join(", ")}
                  </div>
                  <div style={{ fontSize: "0.775rem", color: "#7b757e", marginTop: "2px" }}>
                    {parseFechaISO(ultimaVisita.fecha).toLocaleDateString("es-GT", { day: "2-digit", month: "long", year: "numeric" })}
                  </div>
                </div>
                <div style={{ fontWeight: 700, color: "#685681", fontSize: "0.9rem" }}>
                  Q{Number(ultimaVisita.total_pagado).toFixed(2)}
                </div>
              </div>
            </>
          )}

        </div>
    </ClienteLayout>
  );
}
