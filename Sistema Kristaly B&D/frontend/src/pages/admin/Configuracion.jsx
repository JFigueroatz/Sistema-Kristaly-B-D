import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { useToast } from "../../context/ToastContext";
import { Clock, Calendar, Ban, Plus, Trash2, Settings, Star, User } from "lucide-react";
import api from "../../lib/api";
import { useNavigate } from "react-router-dom";

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];


const s = {
  title: { fontFamily: "'Playfair Display', serif", fontSize: "1.75rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "4px" },
  sub: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "28px" },

  // Tabs
  tabs: { display: "flex", borderBottom: "1px solid #e0d8e8", marginBottom: "28px", gap: "0" },
  tab: (active) => ({
    padding: "12px 20px", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer",
    color: active ? "#685681" : "#7b757e", background: "none", border: "none",
    borderBottom: active ? "2px solid #685681" : "2px solid transparent",
    marginBottom: "-1px", transition: "all 0.15s", fontFamily: "'Plus Jakarta Sans', sans-serif",
  }),

  // Layout horarios
  horLayout: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", alignItems: "flex-start" },
  card: { backgroundColor: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 16px rgba(0,0,0,0.06)", border: "1.5px solid #f0eded", marginBottom: "20px" },
  cardTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.05rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "18px", display: "flex", alignItems: "center", gap: "8px" },

  // Bloque item
  bloqueRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderRadius: "12px", border: "1.5px solid #f0eded", backgroundColor: "#FDFBF7", marginBottom: "10px" },
  bloqueLeft: { display: "flex", alignItems: "center", gap: "12px" },
  bloqueIconBox: { width: "38px", height: "38px", borderRadius: "10px", backgroundColor: "#f3f0f8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" },
  bloqueName: { fontWeight: 600, fontSize: "0.875rem", color: "#1b1c1c" },
  bloqueHora: { fontSize: "0.78rem", color: "#7b757e", marginTop: "2px" },

  // Toggle switch
  toggleTrack: (on) => ({
    width: "44px", height: "24px", borderRadius: "999px", cursor: "pointer",
    backgroundColor: on ? "#685681" : "#cbc4ce", position: "relative",
    transition: "background 0.2s", flexShrink: 0, border: "none", padding: 0,
  }),
  toggleThumb: (on) => ({
    position: "absolute", top: "3px", left: on ? "23px" : "3px",
    width: "18px", height: "18px", borderRadius: "50%",
    backgroundColor: "#fff", transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
  }),

  // Días checkboxes
  diasGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" },
  diaItem: (on, disabled) => ({
    display: "flex", alignItems: "center", gap: "10px", padding: "12px 14px",
    borderRadius: "10px", border: `1.5px solid ${on ? "#685681" : "#e0d8e8"}`,
    backgroundColor: on ? "#f3f0f8" : "#fff",
    cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1,
    transition: "all 0.15s",
  }),
  diaCheck: (on) => ({
    width: "18px", height: "18px", borderRadius: "4px", flexShrink: 0,
    border: `2px solid ${on ? "#685681" : "#cbc4ce"}`,
    backgroundColor: on ? "#685681" : "transparent",
    display: "flex", alignItems: "center", justifyContent: "center",
  }),

  // Días cerrados
  cerradoItem: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 14px", borderRadius: "10px", backgroundColor: "#fff5f5", border: "1.5px solid #fecdd3", marginBottom: "8px" },
  cerradoLeft: { display: "flex", alignItems: "center", gap: "8px", fontSize: "0.875rem", fontWeight: 600, color: "#1b1c1c" },
  cerradoDelBtn: { background: "none", border: "none", cursor: "pointer", color: "#ef4444", display: "flex", padding: "4px", borderRadius: "6px" },
  addFechaRow: { display: "flex", gap: "8px", marginTop: "8px" },
  addFechaInput: { flex: 1, padding: "9px 12px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", outline: "none", fontFamily: "'Plus Jakarta Sans', sans-serif", backgroundColor: "#FDFBF7" },
  addFechaLabel: { flex: 1, padding: "9px 12px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", outline: "none", fontFamily: "'Plus Jakarta Sans', sans-serif", backgroundColor: "#FDFBF7" },
  addBtn: { padding: "9px 14px", borderRadius: "10px", border: "none", backgroundColor: "#f3f0f8", color: "#685681", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" },

  // Puntos
  puntosCard: { maxWidth: "580px" },
  formGroup: { marginBottom: "20px" },
  label: { display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#49454d", marginBottom: "6px" },
  input: { width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", outline: "none", boxSizing: "border-box", backgroundColor: "#FDFBF7", fontFamily: "'Plus Jakarta Sans', sans-serif" },
  select: { width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", outline: "none", boxSizing: "border-box", backgroundColor: "#FDFBF7", fontFamily: "'Plus Jakarta Sans', sans-serif", cursor: "pointer" },
  inlineRow: { display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" },
  inlineLabel: { fontSize: "0.875rem", color: "#49454d" },
  inlineInput: { width: "90px", padding: "9px 12px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", outline: "none", backgroundColor: "#FDFBF7", fontFamily: "'Plus Jakarta Sans', sans-serif", textAlign: "center" },
  switchRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderRadius: "12px", border: "1.5px solid #f0eded", backgroundColor: "#FDFBF7" },
  switchLabel: { fontWeight: 600, fontSize: "0.875rem", color: "#1b1c1c" },
  switchSub: { fontSize: "0.78rem", color: "#7b757e", marginTop: "2px" },
  saveBtn: { marginTop: "4px", padding: "11px 28px", borderRadius: "10px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", fontFamily: "'Plus Jakarta Sans', sans-serif" },

  // General
  generalGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", maxWidth: "620px" },
  fullSpan: { gridColumn: "1 / -1" },
};

function Toggle({ on, onChange }) {
  return (
    <button style={s.toggleTrack(on)} onClick={onChange} type="button">
      <div style={s.toggleThumb(on)} />
    </button>
  );
}

export default function Configuracion() {
  const toast = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState("horarios");

  // Bloques
  const [bloques, setBloques] = useState([]);
  const [toggling, setToggling] = useState(null);

  // Días de atención (API)
  const [diasActivos, setDiasActivos] = useState([true, true, true, true, true, true]);
  const [savingDias, setSavingDias] = useState(false);

  // Días cerrados (API)
  const [cerrados, setCerrados] = useState([]);
  const [nuevaFecha, setNuevaFecha] = useState("");
  const [nuevaLabel, setNuevaLabel] = useState("");

  // Puntos (API)
  const [quetzalesPorPunto, setQuetzalesPorPunto] = useState(10);
  const [vigencia, setVigencia] = useState("60");
  const [caducidad, setCaducidad] = useState(true);
  const [savingPuntos, setSavingPuntos] = useState(false);

  useEffect(() => {
    if (tab === "horarios") {
      api.get("/admin/bloques?todos=true").then(r => setBloques(r.data)).catch(() => {});
      api.get("/admin/dias-cerrados").then(r => setCerrados(r.data)).catch(() => {});
    }
    if (tab === "horarios" || tab === "puntos") {
      api.get("/admin/configuracion").then(r => {
        setDiasActivos(r.data.dias_atencion);
        setQuetzalesPorPunto(r.data.quetzales_por_punto);
        setVigencia(r.data.vigencia_canjes_dias);
        setCaducidad(r.data.caducidad_puntos);
      }).catch(() => {});
    }
  }, [tab]);

  const handleToggleBloque = async (bloque) => {
    setToggling(bloque.id);
    try {
      const { data } = await api.put(`/admin/bloques/${bloque.id}/toggle`);
      setBloques(prev => prev.map(b => b.id === data.id ? data : b));
    } catch {
      toast.show("Error al actualizar el bloque");
    } finally {
      setToggling(null);
    }
  };

  const agregarCerrado = async () => {
    if (!nuevaFecha || !nuevaLabel.trim()) return toast.show("Completa la fecha y el nombre del día cerrado");
    try {
      const { data } = await api.post("/admin/dias-cerrados", { fecha: nuevaFecha, label: nuevaLabel.trim() });
      setCerrados(prev => [...prev, data]);
      setNuevaFecha("");
      setNuevaLabel("");
      toast.show("Día cerrado agregado", "success");
    } catch {
      toast.show("Error al agregar el día cerrado");
    }
  };

  const eliminarCerrado = async (id) => {
    try {
      await api.delete(`/admin/dias-cerrados/${id}`);
      setCerrados(prev => prev.filter(c => c.id !== id));
    } catch {
      toast.show("Error al eliminar");
    }
  };

  const guardarDias = async () => {
    setSavingDias(true);
    try {
      await api.put("/admin/configuracion", { dias_atencion: diasActivos });
      toast.show("Días de atención guardados", "success");
    } catch {
      toast.show("Error al guardar");
    } finally { setSavingDias(false); }
  };

  const guardarPuntos = async () => {
    setSavingPuntos(true);
    try {
      await api.put("/admin/configuracion", {
        quetzales_por_punto: quetzalesPorPunto,
        vigencia_canjes_dias: vigencia,
        caducidad_puntos: caducidad,
      });
      toast.show("Configuración de puntos guardada", "success");
    } catch {
      toast.show("Error al guardar");
    } finally { setSavingPuntos(false); }
  };

  return (
    <AdminLayout>
      <div style={s.title}>Configuración</div>
      <p style={s.sub}>Ajusta los parámetros del sistema.</p>

      {/* Tabs */}
      <div style={s.tabs}>
        {[
          { key: "horarios", label: "Horarios" },
          { key: "puntos",   label: "Sistema de Puntos" },
          { key: "cuenta",   label: "Cuenta" },
        ].map(t => (
          <button key={t.key} style={s.tab(tab === t.key)} onClick={() => setTab(t.key)}>{t.label}</button>
        ))}
      </div>

      {/* ── Tab Horarios ── */}
      {tab === "horarios" && (
        <div style={s.horLayout}>
          {/* Bloques horarios */}
          <div>
            <div style={s.card}>
              <div style={s.cardTitle}><Clock size={16} color="#685681" /> Bloques Horarios</div>
              {bloques.length === 0 && <p style={{ color: "#7b757e", fontSize: "0.85rem" }}>Cargando...</p>}
              {bloques.map((b, i) => (
                <div key={b.id} style={s.bloqueRow}>
                  <div style={s.bloqueLeft}>
                    <div style={s.bloqueIconBox}><Clock size={18} color="#685681" /></div>
                    <div>
                      <div style={s.bloqueName}>{b.nombre}</div>
                      <div style={s.bloqueHora}>{b.hora_inicio} – {b.hora_fin}</div>
                    </div>
                  </div>
                  <Toggle on={b.activo} onChange={() => toggling !== b.id && handleToggleBloque(b)} />
                </div>
              ))}
            </div>
          </div>

          {/* Días de atención + cerrados */}
          <div>
            <div style={s.card}>
              <div style={s.cardTitle}><Calendar size={16} color="#685681" /> Días de Atención</div>
              <div style={s.diasGrid}>
                {DIAS.map((dia, i) => (
                  <div key={dia} style={s.diaItem(diasActivos[i], false)} onClick={() => setDiasActivos(prev => prev.map((v, j) => j === i ? !v : v))}>
                    <div style={s.diaCheck(diasActivos[i])}>
                      {diasActivos[i] && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                    </div>
                    <span style={{ fontSize: "0.875rem", color: "#1b1c1c" }}>{dia}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: "16px" }}>
                <button style={s.saveBtn} onClick={guardarDias} disabled={savingDias}>
                  {savingDias ? "Guardando..." : "Guardar días"}
                </button>
              </div>
            </div>

            <div style={s.card}>
              <div style={s.cardTitle}><Ban size={16} color="#685681" /> Días Cerrados</div>
              {cerrados.map(c => (
                <div key={c.id} style={s.cerradoItem}>
                  <div style={s.cerradoLeft}>
                    <Ban size={14} color="#ef4444" />
                    {c.label}
                  </div>
                  <button style={s.cerradoDelBtn} onClick={() => eliminarCerrado(c.id)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <div style={s.addFechaRow}>
                <input type="date" style={s.addFechaInput} value={nuevaFecha} onChange={e => setNuevaFecha(e.target.value)} />
                <input type="text" style={s.addFechaLabel} placeholder="Ej: Día del trabajo" value={nuevaLabel} onChange={e => setNuevaLabel(e.target.value)} />
                <button style={s.addBtn} onClick={agregarCerrado}><Plus size={15} /> Agregar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab Sistema de Puntos ── */}
      {tab === "puntos" && (
        <div style={s.puntosCard}>
          <div style={s.card}>
            <div style={s.cardTitle}><Star size={16} color="#685681" /> Sistema de Puntos</div>

            <div style={s.formGroup}>
              <label style={s.label}>Conversión de puntos</label>
              <div style={s.inlineRow}>
                <span style={s.inlineLabel}>Cada</span>
                <input type="number" min="1" style={s.inlineInput} value={quetzalesPorPunto} onChange={e => setQuetzalesPorPunto(Number(e.target.value))} />
                <span style={s.inlineLabel}>quetzales de consumo = 1 punto</span>
              </div>
            </div>

            <div style={s.formGroup}>
              <label style={s.label}>Vigencia de códigos de canje</label>
              <select style={s.select} value={vigencia} onChange={e => setVigencia(e.target.value)}>
                <option value="30">30 días</option>
                <option value="60">60 días</option>
                <option value="90">90 días</option>
              </select>
            </div>

            <div style={{ ...s.formGroup, marginBottom: 0 }}>
              <div style={s.switchRow}>
                <div>
                  <div style={s.switchLabel}>Caducidad automática de puntos</div>
                  <div style={s.switchSub}>Los puntos expiran al finalizar el año fiscal</div>
                </div>
                <Toggle on={caducidad} onChange={() => setCaducidad(v => !v)} />
              </div>
            </div>

            <div style={{ marginTop: "24px" }}>
              <button style={s.saveBtn} onClick={guardarPuntos}>Guardar configuración</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab Cuenta ── */}
      {tab === "cuenta" && (
        <div style={{ maxWidth: "480px" }}>
          <div style={s.card}>
            <div style={s.cardTitle}><User size={16} color="#685681" /> Perfil de administradora</div>
            <p style={{ fontSize: "0.875rem", color: "#7b757e", marginBottom: "20px", lineHeight: 1.6 }}>
              Aquí puedes actualizar tu nombre, teléfono y contraseña de acceso al sistema.
            </p>
            <button
              style={s.saveBtn}
              onClick={() => navigate("/admin/perfil")}
            >
              Ir a Mi Perfil
            </button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
