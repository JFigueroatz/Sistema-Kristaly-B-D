import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import AdminLayout from "../../components/AdminLayout";
import { TrendingUp, Calendar, Users, DollarSign } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";
import api from "../../lib/api";

const s = {
  header: { marginBottom: "32px" },
  titulo: { fontFamily: "'Playfair Display', serif", fontSize: "1.75rem", fontWeight: 700, color: "#1b1c1c" },
  sub: { color: "#7b757e", fontSize: "0.875rem", marginTop: "4px" },
  kpisGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "32px" },
  kpiCard: (color) => ({
    backgroundColor: "#fff", borderRadius: "16px", padding: "22px 24px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.05)", border: "1.5px solid #f0eded",
    display: "flex", alignItems: "flex-start", gap: "16px",
  }),
  kpiIconWrap: (bg) => ({
    width: "48px", height: "48px", borderRadius: "14px",
    backgroundColor: bg, display: "flex", alignItems: "center",
    justifyContent: "center", flexShrink: 0,
  }),
  kpiLabel: { fontSize: "0.78rem", color: "#7b757e", fontWeight: 500, marginBottom: "4px" },
  kpiValue: { fontFamily: "'Playfair Display', serif", fontSize: "1.75rem", fontWeight: 700, color: "#1b1c1c", lineHeight: 1 },
  kpiSub: { fontSize: "0.72rem", color: "#b0aab5", marginTop: "4px" },
  chartsGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" },
  chartCard: { backgroundColor: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.05)", border: "1.5px solid #f0eded" },
  chartTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.05rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "4px" },
  chartSub: { fontSize: "0.775rem", color: "#7b757e", marginBottom: "20px" },
};

const KPIS_CONFIG = [
  { key: "visitasMes",     label: "Visitas este mes",    icon: TrendingUp,  bg: "#f3f0f8", color: "#685681", suffix: "" },
  { key: "ingresosMes",    label: "Ingresos este mes",   icon: DollarSign,  bg: "#fef3c7", color: "#d97706", prefix: "Q" },
  { key: "citasPendientes",label: "Citas pendientes",    icon: Calendar,    bg: "#dbeafe", color: "#2563eb", suffix: "" },
  { key: "clientasActivas",label: "Clientas activas",    icon: Users,       bg: "#dcfce7", color: "#16a34a", suffix: "" },
];

function TooltipQ({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ backgroundColor: "#fff", border: "1.5px solid #e8e0f0", borderRadius: "10px", padding: "10px 14px", fontSize: "0.8rem" }}>
      <div style={{ fontWeight: 700, color: "#1b1c1c", marginBottom: "4px" }}>{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} style={{ color: p.color }}>
          {p.name}: {p.dataKey === "ingresos" ? `Q${p.value.toFixed(2)}` : p.value}
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { usuario } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/admin/stats").then(({ data: d }) => setData(d));
  }, []);

  const saludo = () => {
    const h = new Date().getHours();
    if (h < 12) return "Buenos días";
    if (h < 18) return "Buenas tardes";
    return "Buenas noches";
  };

  if (!data) return (
    <AdminLayout>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "40vh" }}>
        <p style={{ color: "#7b757e" }}>Cargando estadísticas...</p>
      </div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      <div style={s.header}>
        <div style={s.titulo}>{saludo()}, {usuario?.nombre?.split(" ")[0]}</div>
        <p style={s.sub}>Aquí tienes el resumen del negocio en tiempo real.</p>
      </div>

      {/* KPIs */}
      <div style={s.kpisGrid}>
        {KPIS_CONFIG.map(({ key, label, icon: Icon, bg, color, prefix, suffix }) => (
          <div key={key} style={s.kpiCard()}>
            <div style={s.kpiIconWrap(bg)}>
              <Icon size={22} color={color} />
            </div>
            <div>
              <div style={s.kpiLabel}>{label}</div>
              <div style={s.kpiValue}>
                {prefix}{key === "ingresosMes"
                  ? Number(data.kpis[key]).toFixed(0)
                  : data.kpis[key]}
              </div>
              <div style={s.kpiSub}>{key === "ingresosMes" ? "quetzales" : "total"}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Gráficas */}
      <div style={s.chartsGrid}>

        {/* Ingresos del mes */}
        <div style={s.chartCard}>
          <div style={s.chartTitle}>Ingresos del mes</div>
          <div style={s.chartSub}>Ingresos diarios — {new Date().toLocaleDateString("es-GT", { month: "long", year: "numeric" })}</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data.porDia} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradIngresos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#685681" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#685681" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0eded" />
              <XAxis dataKey="dia" tick={{ fontSize: 11, fill: "#7b757e" }} axisLine={false} tickLine={false} interval={3} />
              <YAxis tick={{ fontSize: 11, fill: "#7b757e" }} axisLine={false} tickLine={false} tickFormatter={(v) => `Q${v}`} />
              <Tooltip content={<TooltipQ />} />
              <Area type="monotone" dataKey="ingresos" name="Ingresos" stroke="#685681" strokeWidth={2.5} fill="url(#gradIngresos)" dot={{ fill: "#685681", r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Visitas del mes */}
        <div style={s.chartCard}>
          <div style={s.chartTitle}>Visitas del mes</div>
          <div style={s.chartSub}>Visitas por día — {new Date().toLocaleDateString("es-GT", { month: "long", year: "numeric" })}</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.porDia} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0eded" vertical={false} />
              <XAxis dataKey="dia" tick={{ fontSize: 11, fill: "#7b757e" }} axisLine={false} tickLine={false} interval={3} />
              <YAxis tick={{ fontSize: 11, fill: "#7b757e" }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<TooltipQ />} />
              <Bar dataKey="visitas" name="Visitas" fill="#B8A4D4" radius={[6, 6, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AdminLayout>
  );
}
