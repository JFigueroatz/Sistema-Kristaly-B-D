import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { Trophy } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import api from "../../lib/api";

const ESTADO_COLORES = {
  PENDIENTE:  "#f59e0b",
  CONFIRMADA: "#3b82f6",
  COMPLETADA: "#10b981",
  CANCELADA:  "#ef4444",
};
const ESTADO_LABEL = {
  PENDIENTE:  "Pendiente",
  CONFIRMADA: "Confirmada",
  COMPLETADA: "Completada",
  CANCELADA:  "Cancelada",
};

const s = {
  titulo: { fontFamily: "'Playfair Display', serif", fontSize: "1.75rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "4px" },
  sub: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "32px" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" },
  card: { backgroundColor: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.05)", border: "1.5px solid #f0eded" },
  cardFull: { backgroundColor: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.05)", border: "1.5px solid #f0eded", marginBottom: "20px" },
  cardTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.05rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "4px" },
  cardSub: { fontSize: "0.775rem", color: "#7b757e", marginBottom: "20px" },
  rankRow: { display: "flex", alignItems: "center", gap: "14px", padding: "10px 0", borderBottom: "1px solid #f5f3f8" },
  rankNum: (top) => ({
    width: "28px", height: "28px", borderRadius: "50%", flexShrink: 0,
    background: top ? "linear-gradient(135deg, #685681, #B8A4D4)" : "#f3f0f8",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "0.75rem", fontWeight: 700, color: top ? "#fff" : "#685681",
  }),
  rankNombre: { fontWeight: 600, fontSize: "0.875rem", color: "#1b1c1c", flex: 1 },
  rankVisitas: { fontSize: "0.8rem", color: "#7b757e", fontWeight: 500 },
};

function TooltipCustom({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ backgroundColor: "#fff", border: "1.5px solid #e8e0f0", borderRadius: "10px", padding: "10px 14px", fontSize: "0.8rem" }}>
      <div style={{ fontWeight: 700, color: "#1b1c1c", marginBottom: "4px" }}>{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} style={{ color: p.color }}>{p.name}: {p.value}</div>
      ))}
    </div>
  );
}

function LabelPie({ cx, cy, midAngle, innerRadius, outerRadius, percent }) {
  if (percent < 0.05) return null;
  const RAD = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RAD);
  const y = cy + r * Math.sin(-midAngle * RAD);
  return <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={700}>{`${(percent * 100).toFixed(0)}%`}</text>;
}

export default function Insights() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/admin/stats").then(({ data: d }) => setData(d));
  }, []);

  if (!data) return (
    <AdminLayout>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "40vh" }}>
        <p style={{ color: "#7b757e" }}>Cargando análisis...</p>
      </div>
    </AdminLayout>
  );

  const pieData = data.estadosCitas.map((e) => ({
    name: ESTADO_LABEL[e.estado] ?? e.estado,
    value: e.cantidad,
    color: ESTADO_COLORES[e.estado] ?? "#999",
  }));

  return (
    <AdminLayout>
      <div style={s.titulo}>Insights del negocio</div>
      <p style={s.sub}>Análisis detallado de servicios, citas y clientas frecuentes.</p>

      <div style={s.grid}>

        {/* Servicios más solicitados */}
        <div style={s.card}>
          <div style={s.cardTitle}>Servicios más solicitados</div>
          <div style={s.cardSub}>Top 5 por número de veces realizados</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={data.serviciosPopulares}
              layout="vertical"
              margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0eded" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: "#7b757e" }} axisLine={false} tickLine={false} allowDecimals={false} />
              <YAxis type="category" dataKey="nombre" width={120} tick={{ fontSize: 11, fill: "#49454d" }} axisLine={false} tickLine={false} />
              <Tooltip content={<TooltipCustom />} />
              <Bar dataKey="cantidad" name="Veces" fill="#685681" radius={[0, 6, 6, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Estados de citas */}
        <div style={s.card}>
          <div style={s.cardTitle}>Estado de citas</div>
          <div style={s.cardSub}>Distribución de todas las citas registradas</div>
          {pieData.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#7b757e", fontSize: "0.875rem" }}>Sin citas registradas</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={85} dataKey="value" labelLine={false} label={<LabelPie />}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Legend
                  iconType="circle" iconSize={10}
                  formatter={(value) => <span style={{ fontSize: "0.78rem", color: "#49454d" }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Top clientas */}
      <div style={s.cardFull}>
        <div style={s.cardTitle}>
          <Trophy size={16} style={{ display: "inline", marginRight: "8px", color: "#d97706" }} />
          Top clientas más frecuentes
        </div>
        <div style={s.cardSub}>Clientas con mayor número de visitas registradas</div>
        {data.topClientas.length === 0 ? (
          <p style={{ color: "#7b757e", fontSize: "0.875rem" }}>Sin visitas registradas aún.</p>
        ) : (
          data.topClientas.map((c, i) => (
            <div key={i} style={{ ...s.rankRow, borderBottom: i === data.topClientas.length - 1 ? "none" : undefined }}>
              <div style={s.rankNum(i === 0)}>{i + 1}</div>
              <div style={s.rankNombre}>{c.nombre}</div>
              <div style={s.rankVisitas}>{c.visitas} visita{c.visitas !== 1 ? "s" : ""}</div>
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  );
}
