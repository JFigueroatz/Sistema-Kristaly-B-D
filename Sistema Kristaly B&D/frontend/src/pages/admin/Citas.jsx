import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Plus, X, Check, Clock, Trash2, Star } from "lucide-react";
import AdminLayout from "../../components/AdminLayout";
import { useToast } from "../../context/ToastContext";
import api from "../../lib/api";
import { parseFechaISO } from "../../lib/dates";

// ─── Helpers de fechas ───────────────────────────────────────────────────────
const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function lunesDeSemana(ref) {
  const d = new Date(ref);
  const day = d.getDay(); // 0=Dom
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function toISO(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function mismaFecha(apiDate, localDate) {
  // API dates come as UTC ISO strings — extract date part directly to avoid timezone shift
  const a = typeof apiDate === "string" ? apiDate.split("T")[0] : toISO(apiDate);
  // diasSemana dates are local midnight — use local date methods
  const b = toISO(localDate);
  return a === b;
}

// ─── Colores por estado ──────────────────────────────────────────────────────
const ESTADO_STYLE = {
  CONFIRMADA: { bg: "#f0fdf4", border: "#22c55e", badgeBg: "#bbf7d0", badgeColor: "#15803d" },
  PENDIENTE:  { bg: "#fff7ed", border: "#fb923c", badgeBg: "#fed7aa", badgeColor: "#c2410c" },
  COMPLETADA: { bg: "#f3f0f8", border: "#685681", badgeBg: "#b8a4d4", badgeColor: "#fff"    },
  CANCELADA:  { bg: "#f8f6fa", border: "#cbc4ce", badgeBg: "#e4e2e1", badgeColor: "#49454d" },
};

// ─── Styles ──────────────────────────────────────────────────────────────────
const s = {
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "24px", flexWrap: "wrap", gap: "16px" },
  title: { fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "#1b1c1c", margin: 0 },
  controls: { display: "flex", alignItems: "center", gap: "16px", marginTop: "10px" },
  toggleGroup: { display: "flex", backgroundColor: "#f0eded", borderRadius: "999px", padding: "4px" },
  toggleBtn: (active) => ({ padding: "6px 20px", borderRadius: "999px", border: "none", cursor: "pointer", fontSize: "0.82rem", fontWeight: 600, backgroundColor: active ? "#fff" : "transparent", color: active ? "#685681" : "#49454d", boxShadow: active ? "0 1px 6px rgba(104,86,129,0.12)" : "none", transition: "all 0.15s" }),
  weekNav: { display: "flex", alignItems: "center", gap: "8px", color: "#685681", fontWeight: 600 },
  navBtn: { background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", padding: "6px", borderRadius: "999px", color: "#685681" },
  weekLabel: { fontSize: "0.95rem", minWidth: "200px", textAlign: "center" },
  mesSelect: { padding: "6px 12px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.82rem", fontWeight: 600, color: "#49454d", backgroundColor: "#fff", cursor: "pointer", outline: "none", fontFamily: "'Plus Jakarta Sans', sans-serif" },
  newBtn: { display: "flex", alignItems: "center", gap: "8px", padding: "10px 20px", borderRadius: "12px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", boxShadow: "0 4px 12px rgba(184,164,212,0.35)" },

  legend: { display: "flex", gap: "20px", alignItems: "center", marginBottom: "16px", padding: "12px 20px", backgroundColor: "#f6f3f2", borderRadius: "12px", flexWrap: "wrap" },
  legendItem: { display: "flex", alignItems: "center", gap: "6px", fontSize: "0.78rem", color: "#49454d" },
  legendDot: (color) => ({ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: color }),

  grid: { backgroundColor: "#fff", borderRadius: "16px", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.07)", border: "1px solid #f0eded" },
  gridHeader: { display: "grid", gridTemplateColumns: "90px repeat(6, 1fr)", borderBottom: "1px solid #f0eded", backgroundColor: "#faf8fc" },
  gridHeaderCell: (isToday) => ({ padding: "14px 8px", textAlign: "center", borderLeft: "1px solid #f0eded", backgroundColor: isToday ? "rgba(184,164,212,0.15)" : "transparent" }),
  gridDayLabel: (isToday) => ({ fontSize: "0.72rem", fontWeight: 600, color: isToday ? "#685681" : "#7b757e", textTransform: "uppercase", letterSpacing: "0.06em" }),
  gridDayNum: (isToday) => ({ fontSize: "1.25rem", fontWeight: 700, color: isToday ? "#685681" : "#1b1c1c", marginTop: "2px" }),

  timeRow: { display: "grid", gridTemplateColumns: "90px repeat(6, 1fr)", borderBottom: "1px solid #f0eded", minHeight: "110px" },
  timeCell: { display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 600, color: "#7b757e" },
  slotCell: (isToday) => ({ padding: "6px", borderLeft: "1px solid #f0eded", backgroundColor: isToday ? "rgba(184,164,212,0.07)" : "transparent", overflow: "hidden", minWidth: 0 }),
  breakRow: { backgroundColor: "#faf8fc", borderBottom: "1px solid #f0eded", textAlign: "center", padding: "8px", fontSize: "0.72rem", fontWeight: 700, color: "#7b757e", textTransform: "uppercase", letterSpacing: "0.08em" },

  citaCard: (estado) => ({
    height: "100%", minHeight: "90px",
    width: "100%", boxSizing: "border-box", overflow: "hidden",
    backgroundColor: ESTADO_STYLE[estado]?.bg || "#f8f6fa",
    borderLeft: `4px solid ${ESTADO_STYLE[estado]?.border || "#cbc4ce"}`,
    borderRadius: "8px", padding: "8px", cursor: "pointer",
    transition: "box-shadow 0.15s",
  }),
  citaAvatar: { width: "22px", height: "22px", borderRadius: "50%", background: "linear-gradient(135deg, #B8A4D4, #F4C4D8)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "0.65rem", flexShrink: 0 },
  citaNombre: { fontWeight: 700, fontSize: "0.78rem", color: "#1b1c1c", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  citaServicio: { fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em", marginTop: "3px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  citaBadge: (estado) => ({ display: "inline-block", marginTop: "4px", padding: "2px 6px", borderRadius: "4px", fontSize: "0.62rem", fontWeight: 700, backgroundColor: ESTADO_STYLE[estado]?.badgeBg, color: ESTADO_STYLE[estado]?.badgeColor }),
  disponibleSlot: { height: "100%", minHeight: "90px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "8px", border: "1.5px dashed #e0d8e8", cursor: "pointer", opacity: 0, transition: "opacity 0.15s" },

  overlay: { position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "480px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)" },
  modalTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "24px" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#49454d", marginBottom: "6px" },
  select: { width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", outline: "none", boxSizing: "border-box", backgroundColor: "#FDFBF7" },
  input: { width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", outline: "none", boxSizing: "border-box", backgroundColor: "#FDFBF7" },
  modalBtns: { display: "flex", gap: "10px", marginTop: "24px" },
  saveBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, cursor: "pointer" },
  cancelBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "1.5px solid #e0d8e8", backgroundColor: "#fff", color: "#49454d", fontWeight: 600, cursor: "pointer" },

  detailModal: { backgroundColor: "#fff", borderRadius: "20px", padding: "32px", width: "100%", maxWidth: "380px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)" },
  detailHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" },
  detailName: { fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700, color: "#1b1c1c" },
  detailSub: { fontSize: "0.8rem", color: "#7b757e", marginTop: "2px" },
  detailInfo: { backgroundColor: "#faf8fc", borderRadius: "12px", padding: "14px", marginBottom: "16px" },
  detailRow: { display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "0.85rem" },
  detailLabel: { color: "#7b757e" },
  detailVal: { fontWeight: 600, color: "#1b1c1c" },
  estadoBtns: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginTop: "16px" },
  estadoBtn: (color) => ({ padding: "10px", borderRadius: "10px", border: "none", fontWeight: 600, fontSize: "0.8rem", cursor: "pointer", backgroundColor: color === "green" ? "#f0fdf4" : color === "purple" ? "#f3f0f8" : "#fee2e2", color: color === "green" ? "#16a34a" : color === "purple" ? "#685681" : "#dc2626" }),
  completarModal: { backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "520px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)", maxHeight: "90vh", overflowY: "auto" },
  citaInfoBanner: { backgroundColor: "#f3f0f8", borderRadius: "12px", padding: "14px 16px", marginBottom: "20px", display: "flex", gap: "20px" },
  citaInfoItem: { fontSize: "0.82rem" },
  citaInfoLabel: { color: "#7b757e", marginBottom: "2px" },
  citaInfoVal: { fontWeight: 700, color: "#685681" },
  serviciosGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", maxHeight: "200px", overflowY: "auto", padding: "4px" },
  servicioCheck: (sel) => ({ display: "flex", alignItems: "center", gap: "8px", padding: "10px 12px", borderRadius: "10px", border: `1.5px solid ${sel ? "#B8A4D4" : "#e0d8e8"}`, backgroundColor: sel ? "#f3f0f8" : "#fff", cursor: "pointer", fontSize: "0.82rem", fontWeight: sel ? 600 : 400, color: sel ? "#685681" : "#49454d" }),
  preview: { backgroundColor: "#f9f7fc", borderRadius: "12px", padding: "16px", marginTop: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  previewLabel: { fontSize: "0.8rem", color: "#7b757e" },
  previewValue: { fontFamily: "'Playfair Display', serif", fontSize: "1.25rem", fontWeight: 700, color: "#685681" },
};

const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

const BLOQUES_BREAK = ["12:00"]; // franjas a mostrar como almuerzo

export default function Citas() {
  const [semanaRef, setSemanaRef]   = useState(lunesDeSemana(new Date()));
  const [citas, setCitas]           = useState([]);
  const [clientas, setClientas]     = useState([]);
  const [bloques, setBloques]         = useState([]);
  const [servicios, setServicios]     = useState([]);
  const [modal, setModal]             = useState(false);
  const [detalle, setDetalle]         = useState(null);
  const [confirmEliminar, setConfirmEliminar] = useState(null);
  const [modalCompletar, setModalCompletar]   = useState(null);
  const [formVisita, setFormVisita]   = useState({ servicio_ids: [] });
  const [loadingCompletar, setLoadingCompletar] = useState(false);
  const [form, setForm]               = useState({ clienta_id: "", bloque_id: "", fecha: "", notas: "" });
  const [bloquesDisp, setBloquesDisp] = useState([]);
  const [loading, setLoading]         = useState(false);
  const [quetzalesPorPunto, setQuetzalesPorPunto] = useState(10);
  const toast = useToast();

  const diasSemana = Array.from({ length: 6 }, (_, i) => addDays(semanaRef, i));
  const hoy = toISO(new Date()); // usa métodos locales — ya corregido en toISO

  const cargarCitas = async () => {
    try {
      const fin = addDays(semanaRef, 5);
      const { data } = await api.get(`/admin/citas?fecha_inicio=${toISO(semanaRef)}&fecha_fin=${toISO(fin)}`);
      setCitas(data);
    } catch { /* silencioso — la tabla muestra vacío */ }
  };

  useEffect(() => {
    cargarCitas();
  }, [semanaRef]);

  useEffect(() => {
    api.get("/admin/clientas").then(r => setClientas(r.data));
    api.get("/admin/bloques").then(r => setBloques(r.data));
    api.get("/admin/servicios").then(r => setServicios(r.data.filter(s => s.activo)));
    api.get("/admin/configuracion").then(r => setQuetzalesPorPunto(r.data.quetzales_por_punto)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!form.fecha) { setBloquesDisp([]); return; }
    api.get(`/admin/disponibilidad?fecha=${form.fecha}`).then(r => setBloquesDisp(r.data));
  }, [form.fecha]);

  const semanaLabel = () => {
    const fin = addDays(semanaRef, 5);
    const fmt = (d) => d.toLocaleDateString("es-GT", { day: "numeric", month: "short" });
    return `${fmt(semanaRef)} – ${fmt(fin)} ${fin.getFullYear()}`;
  };

  const irAMes = (mes, anio) => {
    setSemanaRef(lunesDeSemana(new Date(anio, mes, 1)));
  };

  const citasDe = (dia, bloqueId) =>
    citas.filter(c => mismaFecha(c.fecha, dia) && c.bloque_id === bloqueId);

  const abrirNueva = (fecha = "", bloqueId = "") => {
    setForm({ clienta_id: "", bloque_id: bloqueId ? String(bloqueId) : "", fecha: fecha || "", notas: "" });
    setModal(true);
  };

  const guardar = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/admin/citas", form);
      setModal(false);
      cargarCitas();
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al crear cita");
    } finally { setLoading(false); }
  };

  const cambiarEstado = async (id, estado) => {
    try {
      await api.put(`/admin/citas/${id}`, { estado });
      setDetalle(null);
      cargarCitas();
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al cambiar estado");
    }
  };

  const abrirCompletar = (cita) => {
    setFormVisita({ servicio_ids: [] });
    setModalCompletar(cita);
  };

  const completarCita = async (e) => {
    e.preventDefault();
    if (!formVisita.servicio_ids.length) {
      toast.show("Selecciona al menos un servicio realizado");
      return;
    }
    setLoadingCompletar(true);
    try {
      await api.put(`/admin/citas/${modalCompletar.id}`, { estado: "COMPLETADA" });
      await api.post("/admin/visitas", {
        clienta_id: modalCompletar.clienta_id,
        servicio_ids: formVisita.servicio_ids,
        fecha: modalCompletar.fecha.split("T")[0],
      });
      toast.show("Cita completada y visita registrada correctamente", "success");
      setModalCompletar(null);
      setDetalle(null);
      cargarCitas();
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al completar la cita");
    } finally {
      setLoadingCompletar(false);
    }
  };

  const toggleServicio = (id) => {
    setFormVisita(f => ({
      servicio_ids: f.servicio_ids.includes(id)
        ? f.servicio_ids.filter(x => x !== id)
        : [...f.servicio_ids, id],
    }));
  };

  const totalSeleccionado = servicios
    .filter(s => formVisita.servicio_ids.includes(s.id))
    .reduce((sum, s) => sum + Number(s.precio), 0);

  const puntosPreview = Math.floor(totalSeleccionado / quetzalesPorPunto);

  const eliminarCita = async () => {
    if (!confirmEliminar) return;
    await api.delete(`/admin/citas/${confirmEliminar}`);
    setConfirmEliminar(null);
    setDetalle(null);
    cargarCitas();
  };

  return (
    <AdminLayout>
      {/* Header */}
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Gestión de Citas</h1>
          <div style={s.controls}>
            <div style={s.weekNav}>
              <button style={s.navBtn} onClick={() => setSemanaRef(addDays(semanaRef, -7))}><ChevronLeft size={18} /></button>
              <span style={s.weekLabel}>Semana del {semanaLabel()}</span>
              <button style={s.navBtn} onClick={() => setSemanaRef(addDays(semanaRef, 7))}><ChevronRight size={18} /></button>
            </div>
            <select
              style={s.mesSelect}
              value={semanaRef.getMonth()}
              onChange={e => irAMes(Number(e.target.value), semanaRef.getFullYear())}
            >
              {MESES.map((m, i) => <option key={i} value={i}>{m}</option>)}
            </select>
            <select
              style={s.mesSelect}
              value={semanaRef.getFullYear()}
              onChange={e => irAMes(semanaRef.getMonth(), Number(e.target.value))}
            >
              {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
        <button style={s.newBtn} onClick={() => abrirNueva()}><Plus size={16} /> Nueva cita manual</button>
      </div>

      {/* Leyenda */}
      <div style={s.legend}>
        {[["#22c55e","Confirmada"],["#fb923c","Pendiente"],["#685681","Completada"],["#cbc4ce","Disponible"]].map(([color, label]) => (
          <div key={label} style={s.legendItem}>
            <span style={s.legendDot(color)} />
            {label}
          </div>
        ))}
      </div>

      {/* Calendario */}
      <div style={s.grid}>
        {/* Header días */}
        <div style={s.gridHeader}>
          <div style={{ padding: "14px" }} />
          {diasSemana.map((dia, i) => {
            const isToday = toISO(dia) === hoy;
            return (
              <div key={i} style={s.gridHeaderCell(isToday)}>
                <div style={s.gridDayLabel(isToday)}>{DIAS[i]}</div>
                <div style={s.gridDayNum(isToday)}>{dia.getDate()}</div>
              </div>
            );
          })}
        </div>

        {/* Filas de bloques */}
        {bloques.map((bloque, bi) => {
          const esBreak = BLOQUES_BREAK.includes(bloque.hora_inicio);
          return (
            <div key={bloque.id}>
              {esBreak && <div style={s.breakRow}>Almuerzo / Mantenimiento</div>}
              <div style={s.timeRow}>
                <div style={s.timeCell}>{bloque.hora_inicio}</div>
                {diasSemana.map((dia, di) => {
                  const isToday = toISO(dia) === hoy;
                  const citasSlot = citasDe(dia, bloque.id);
                  return (
                    <div
                      key={di}
                      style={s.slotCell(isToday)}
                      onClick={() => !citasSlot.length && abrirNueva(toISO(dia), bloque.id)}
                    >
                      {citasSlot.length > 0 ? (
                        citasSlot.map(cita => (
                          <div
                            key={cita.id}
                            style={s.citaCard(cita.estado)}
                            onClick={e => { e.stopPropagation(); setDetalle(cita); }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: "5px", marginBottom: "4px" }}>
                              <div style={s.citaAvatar}>{cita.clienta.nombre[0]?.toUpperCase()}</div>
                              <span style={s.citaNombre}>{cita.clienta.nombre.split(" ")[0]}</span>
                            </div>
                            <div style={{ ...s.citaServicio, color: ESTADO_STYLE[cita.estado]?.border }}>
                              {cita.notas || bloque.nombre}
                            </div>
                            <span style={s.citaBadge(cita.estado)}>
                              {cita.estado.charAt(0) + cita.estado.slice(1).toLowerCase()}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div
                          className="slot-hover"
                          style={s.disponibleSlot}
                          onMouseEnter={e => e.currentTarget.style.opacity = 1}
                          onMouseLeave={e => e.currentTarget.style.opacity = 0}
                        >
                          <Plus size={16} color="#cbc4ce" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal nueva cita */}
      {modal && (
        <div style={s.overlay} onClick={() => setModal(false)}>
          <div style={s.modal} onClick={e => e.stopPropagation()}>
            <h2 style={s.modalTitle}>Nueva cita manual</h2>
            <form onSubmit={guardar}>
              <div style={s.formGroup}>
                <label style={s.label}>Clienta</label>
                <select style={s.select} value={form.clienta_id} onChange={e => setForm({...form, clienta_id: e.target.value})} required>
                  <option value="">Seleccionar clienta...</option>
                  {clientas.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Fecha</label>
                <input type="date" style={s.input} value={form.fecha} onChange={e => setForm({...form, fecha: e.target.value})} required />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Horario</label>
                <select style={s.select} value={form.bloque_id} onChange={e => setForm({...form, bloque_id: e.target.value})} required>
                  <option value="">Seleccionar horario...</option>
                  {(form.fecha ? bloquesDisp : bloques).map(b => (
                    <option key={b.id} value={b.id} disabled={b.disponible === false}>
                      {b.nombre}{b.disponible === false ? " — Ocupado" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Notas / Servicio</label>
                <input style={s.input} placeholder="Ej: Uñas acrílicas" value={form.notas} onChange={e => setForm({...form, notas: e.target.value})} />
              </div>
              <div style={s.modalBtns}>
                <button type="button" style={s.cancelBtn} onClick={() => setModal(false)}>Cancelar</button>
                <button type="submit" style={s.saveBtn} disabled={loading}>{loading ? "Guardando..." : "Crear cita"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal detalle / cambiar estado */}
      {detalle && (
        <div style={s.overlay} onClick={() => setDetalle(null)}>
          <div style={s.detailModal} onClick={e => e.stopPropagation()}>
            <div style={s.detailHeader}>
              <div>
                <div style={s.detailName}>{detalle.clienta.nombre}</div>
                <div style={s.detailSub}>{detalle.clienta.email}</div>
              </div>
              <button style={{ background: "none", border: "none", cursor: "pointer", color: "#7b757e" }} onClick={() => setDetalle(null)}>
                <X size={18} />
              </button>
            </div>
            <div style={s.detailInfo}>
              {[
                ["Fecha", parseFechaISO(detalle.fecha).toLocaleDateString("es-GT", { weekday: "long", day: "numeric", month: "long" })],
                ["Horario", detalle.bloque.nombre],
                ["Estado", detalle.estado.charAt(0) + detalle.estado.slice(1).toLowerCase()],
                ...(detalle.notas ? [["Notas", detalle.notas]] : []),
              ].map(([label, val]) => (
                <div key={label} style={s.detailRow}>
                  <span style={s.detailLabel}>{label}</span>
                  <span style={s.detailVal}>{val}</span>
                </div>
              ))}
            </div>
            {detalle.estado !== "COMPLETADA" && detalle.estado !== "CANCELADA" && (
              <div style={s.estadoBtns}>
                {detalle.estado === "PENDIENTE" && (
                  <button style={s.estadoBtn("green")} onClick={() => cambiarEstado(detalle.id, "CONFIRMADA")}>
                    <Check size={14} /> Confirmar
                  </button>
                )}
                {detalle.estado === "CONFIRMADA" && (
                  <button style={s.estadoBtn("purple")} onClick={() => abrirCompletar(detalle)}>
                    <Clock size={14} /> Completada
                  </button>
                )}
                <button style={s.estadoBtn("red")} onClick={() => cambiarEstado(detalle.id, "CANCELADA")}>
                  <X size={14} /> Cancelar
                </button>
              </div>
            )}
            <button style={{ ...s.cancelBtn, marginTop: "12px", width: "100%", boxSizing: "border-box", color: "#ef4444", borderColor: "#fca5a5", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
              onClick={() => setConfirmEliminar(detalle.id)}>
              <Trash2 size={14} /> Eliminar cita
            </button>
          </div>
        </div>
      )}

      {/* Modal completar cita + registrar visita */}
      {modalCompletar && (
        <div style={{ ...s.overlay, zIndex: 250 }} onClick={() => setModalCompletar(null)}>
          <div style={s.completarModal} onClick={e => e.stopPropagation()}>
            <h2 style={s.modalTitle}>Completar cita y registrar visita</h2>

            {/* Info de la cita (prellenada) */}
            <div style={s.citaInfoBanner}>
              <div style={s.citaInfoItem}>
                <div style={s.citaInfoLabel}>Clienta</div>
                <div style={s.citaInfoVal}>{modalCompletar.clienta.nombre}</div>
              </div>
              <div style={s.citaInfoItem}>
                <div style={s.citaInfoLabel}>Fecha</div>
                <div style={s.citaInfoVal}>
                  {parseFechaISO(modalCompletar.fecha).toLocaleDateString("es-GT", { day: "2-digit", month: "long" })}
                </div>
              </div>
              <div style={s.citaInfoItem}>
                <div style={s.citaInfoLabel}>Horario</div>
                <div style={s.citaInfoVal}>{modalCompletar.bloque.nombre}</div>
              </div>
            </div>

            <form onSubmit={completarCita}>
              <div style={s.formGroup}>
                <label style={s.label}>Servicios realizados</label>
                <div style={s.serviciosGrid}>
                  {servicios.map(sv => {
                    const sel = formVisita.servicio_ids.includes(sv.id);
                    return (
                      <div key={sv.id} style={s.servicioCheck(sel)} onClick={() => toggleServicio(sv.id)}>
                        <input type="checkbox" readOnly checked={sel} style={{ accentColor: "#685681" }} />
                        <div>
                          <div>{sv.nombre}</div>
                          <div style={{ fontSize: "0.72rem", color: "#7b757e" }}>Q{Number(sv.precio).toFixed(0)}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {formVisita.servicio_ids.length > 0 && (
                <div style={s.preview}>
                  <div>
                    <div style={s.previewLabel}>Total a cobrar</div>
                    <div style={s.previewValue}>Q{totalSeleccionado.toFixed(2)}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={s.previewLabel}>Puntos a ganar</div>
                    <div style={{ ...s.previewValue, display: "flex", alignItems: "center", gap: "4px", justifyContent: "flex-end" }}>
                      <Star size={16} fill="#685681" color="#685681" /> +{puntosPreview}
                    </div>
                  </div>
                </div>
              )}

              <div style={s.modalBtns}>
                <button type="button" style={s.cancelBtn} onClick={() => setModalCompletar(null)}>Cancelar</button>
                <button type="submit" style={s.saveBtn} disabled={loadingCompletar}>
                  {loadingCompletar ? "Registrando..." : "Completar y registrar visita"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal confirmar eliminación */}
      {confirmEliminar && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 300 }}
          onClick={() => setConfirmEliminar(null)}>
          <div style={{ backgroundColor: "#fff", borderRadius: "20px", padding: "32px", width: "100%", maxWidth: "360px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)", textAlign: "center" }}
            onClick={e => e.stopPropagation()}>
            <div style={{ width: "52px", height: "52px", borderRadius: "50%", backgroundColor: "#fff5f5", border: "2px solid #fca5a5", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <Trash2 size={22} color="#ef4444" />
            </div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "8px" }}>¿Eliminar esta cita?</div>
            <p style={{ color: "#7b757e", fontSize: "0.875rem", marginBottom: "24px" }}>Esta acción no se puede deshacer.</p>
            <div style={{ display: "flex", gap: "10px" }}>
              <button style={{ flex: 1, padding: "12px", borderRadius: "10px", border: "1.5px solid #e0d8e8", backgroundColor: "#fff", color: "#49454d", fontWeight: 600, cursor: "pointer", fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                onClick={() => setConfirmEliminar(null)}>Cancelar</button>
              <button style={{ flex: 1, padding: "12px", borderRadius: "10px", border: "none", backgroundColor: "#ef4444", color: "#fff", fontWeight: 600, cursor: "pointer", fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                onClick={eliminarCita}>Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
