import { useState, useEffect } from "react";
import { useToast } from "../../context/ToastContext";
import { Plus, Trash2, Star, Search } from "lucide-react";
import AdminLayout from "../../components/AdminLayout";
import api from "../../lib/api";
import { parseFechaISO, isoYYYYMM } from "../../lib/dates";

const s = {
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px" },
  title: { fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "#1b1c1c", margin: 0 },
  subtitle: { color: "#7b757e", fontSize: "0.875rem", marginTop: "4px" },
  newBtn: { display: "flex", alignItems: "center", gap: "8px", padding: "10px 20px", borderRadius: "12px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", boxShadow: "0 4px 12px rgba(184,164,212,0.35)" },
  table: { width: "100%", borderCollapse: "collapse", backgroundColor: "#fff", borderRadius: "14px", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.07)" },
  th: { padding: "14px 16px", textAlign: "left", fontSize: "0.78rem", fontWeight: 600, color: "#7b757e", backgroundColor: "#faf8fc", borderBottom: "1px solid #f0eded", textTransform: "uppercase", letterSpacing: "0.04em" },
  td: { padding: "14px 16px", fontSize: "0.875rem", color: "#1b1c1c", borderBottom: "1px solid #f8f6fa", verticalAlign: "top" },
  avatar: { width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, #B8A4D4, #F4C4D8)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "0.875rem" },
  puntosBadge: { display: "inline-flex", alignItems: "center", gap: "4px", padding: "3px 10px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 700, backgroundColor: "#f3f0f8", color: "#685681" },
  totalBadge: { fontWeight: 700, color: "#1b1c1c", fontSize: "0.95rem" },
  servicioTag: { display: "inline-block", padding: "2px 8px", borderRadius: "6px", fontSize: "0.75rem", backgroundColor: "#f0eded", color: "#49454d", marginRight: "4px", marginBottom: "2px" },
  deleteBtn: { display: "flex", alignItems: "center", gap: "5px", background: "none", border: "1.5px solid #fca5a5", borderRadius: "8px", padding: "6px 10px", cursor: "pointer", color: "#dc2626", fontSize: "0.8rem", fontWeight: 500 },
  overlay: { position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "520px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)", maxHeight: "90vh", overflowY: "auto" },
  confirmModal: { backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "380px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)", textAlign: "center" },
  confirmIcon: { width: "56px", height: "56px", borderRadius: "50%", backgroundColor: "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" },
  confirmTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.25rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "8px" },
  confirmText: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "24px" },
  modalTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "24px" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#49454d", marginBottom: "6px" },
  select: { width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", outline: "none", boxSizing: "border-box", backgroundColor: "#FDFBF7" },
  input: { width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", outline: "none", boxSizing: "border-box", backgroundColor: "#FDFBF7" },
  serviciosGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", maxHeight: "200px", overflowY: "auto", padding: "4px" },
  servicioCheck: (sel) => ({ display: "flex", alignItems: "center", gap: "8px", padding: "10px 12px", borderRadius: "10px", border: `1.5px solid ${sel ? "#B8A4D4" : "#e0d8e8"}`, backgroundColor: sel ? "#f3f0f8" : "#fff", cursor: "pointer", fontSize: "0.82rem", fontWeight: sel ? 600 : 400, color: sel ? "#685681" : "#49454d" }),
  preview: { backgroundColor: "#f9f7fc", borderRadius: "12px", padding: "16px", marginTop: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  previewLabel: { fontSize: "0.8rem", color: "#7b757e" },
  previewValue: { fontFamily: "'Playfair Display', serif", fontSize: "1.25rem", fontWeight: 700, color: "#685681" },
  modalBtns: { display: "flex", gap: "10px", marginTop: "24px" },
  saveBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, cursor: "pointer" },
  cancelBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "1.5px solid #e0d8e8", backgroundColor: "#fff", color: "#49454d", fontWeight: 600, cursor: "pointer" },
  dangerBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", backgroundColor: "#dc2626", color: "#fff", fontWeight: 600, cursor: "pointer" },
  emptyRow: { textAlign: "center", color: "#7b757e", padding: "40px" },
  toolbar: { display: "flex", gap: "12px", alignItems: "center", marginBottom: "20px", flexWrap: "wrap" },
  searchWrap: { position: "relative", flex: 1, maxWidth: "320px" },
  searchIcon: { position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#7b757e", display: "flex" },
  searchInput: { width: "100%", paddingLeft: "38px", paddingRight: "12px", paddingTop: "10px", paddingBottom: "10px", borderRadius: "10px", border: "1.5px solid #e0d8e8", backgroundColor: "#fff", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" },
  filterBtn: (active) => ({ padding: "7px 16px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "0.8rem", fontWeight: 500, backgroundColor: active ? "#685681" : "#f0eded", color: active ? "#fff" : "#49454d", transition: "all 0.15s" }),
  mesSelect: { padding: "7px 14px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "0.8rem", fontWeight: 500, backgroundColor: "#f0eded", color: "#49454d", outline: "none", fontFamily: "'Plus Jakarta Sans', sans-serif", appearance: "none", paddingRight: "28px", backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2349454d' stroke-width='2.5'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center" },
  mesSelectActive: { padding: "7px 14px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "0.8rem", fontWeight: 500, backgroundColor: "#685681", color: "#fff", outline: "none", fontFamily: "'Plus Jakarta Sans', sans-serif", appearance: "none", paddingRight: "28px", backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23ffffff' stroke-width='2.5'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center" },
};

const QUETZALES_POR_PUNTO = 10;

export default function Visitas() {
  const [visitas, setVisitas] = useState([]);
  const [clientas, setClientas] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [modal, setModal] = useState(false);
  const [confirmando, setConfirmando] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [mesFiltro, setMesFiltro] = useState("");
  const toast = useToast();
  const [form, setForm] = useState({ clienta_id: "", servicio_ids: [], fecha: new Date().toISOString().split("T")[0] });

  const cargar = async () => {
    const [v, c, sv] = await Promise.all([
      api.get("/admin/visitas"),
      api.get("/admin/clientas"),
      api.get("/admin/servicios"),
    ]);
    setVisitas(v.data);
    setClientas(c.data);
    setServicios(sv.data.filter(s => s.activo));
  };

  useEffect(() => { cargar(); }, []);

  const totalSeleccionado = servicios
    .filter(s => form.servicio_ids.includes(s.id))
    .reduce((sum, s) => sum + Number(s.precio), 0);

  const puntosPreview = Math.floor(totalSeleccionado / QUETZALES_POR_PUNTO);

  const toggleServicio = (id) => {
    setForm(f => ({
      ...f,
      servicio_ids: f.servicio_ids.includes(id)
        ? f.servicio_ids.filter(x => x !== id)
        : [...f.servicio_ids, id],
    }));
  };

  const abrirModal = () => {
    setForm({ clienta_id: "", servicio_ids: [], fecha: new Date().toISOString().split("T")[0] });
    setModal(true);
  };

  const guardar = async (e) => {
    e.preventDefault();
    if (!form.servicio_ids.length) return toast.show("Selecciona al menos un servicio", "error");
    setLoading(true);
    try {
      await api.post("/admin/visitas", form);
      setModal(false);
      cargar();
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al registrar visita");
    } finally {
      setLoading(false);
    }
  };

  const eliminar = async () => {
    if (!confirmando) return;
    try {
      await api.delete(`/admin/visitas/${confirmando.id}`);
      setConfirmando(null);
      cargar();
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al eliminar");
      setConfirmando(null);
    }
  };

  // Meses únicos presentes en las visitas (para el selector)
  const mesesDisponibles = [...new Set(
    visitas.map(v => isoYYYYMM(v.fecha))
  )].sort().reverse();

  const visitasFiltradas = visitas.filter(v => {
    const nombreOk = !busqueda || v.clienta.nombre.toLowerCase().includes(busqueda.toLowerCase());
    const mesOk = !mesFiltro || isoYYYYMM(v.fecha) === mesFiltro;
    return nombreOk && mesOk;
  });

  const labelMes = (key) => {
    const [y, m] = key.split("-");
    return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("es-GT", { month: "long", year: "numeric" });
  };

  return (
    <AdminLayout>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Visitas</h1>
          <p style={s.subtitle}>Registra las visitas de tus clientas y acumula puntos automáticamente.</p>
        </div>
        <button style={s.newBtn} onClick={abrirModal}><Plus size={16} /> Registrar visita</button>
      </div>

      {/* Barra de filtros */}
      <div style={s.toolbar}>
        <div style={s.searchWrap}>
          <span style={s.searchIcon}><Search size={16} /></span>
          <input
            style={s.searchInput}
            placeholder="Buscar por nombre de clienta..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />
        </div>
        <select
          style={mesFiltro ? s.mesSelectActive : s.mesSelect}
          value={mesFiltro}
          onChange={e => setMesFiltro(e.target.value)}
        >
          <option value="">Todos los meses</option>
          {mesesDisponibles.map(m => (
            <option key={m} value={m}>{labelMes(m)}</option>
          ))}
        </select>
      </div>

      <table style={s.table}>
        <thead>
          <tr>
            {["Clienta", "Fecha", "Servicios", "Total", "Puntos", "Acciones"].map(h => (
              <th key={h} style={s.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visitasFiltradas.map(v => (
            <tr key={v.id}>
              <td style={s.td}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={s.avatar}>{v.clienta.nombre[0]?.toUpperCase()}</div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{v.clienta.nombre}</div>
                    <div style={{ fontSize: "0.75rem", color: "#7b757e" }}>{v.clienta.email}</div>
                  </div>
                </div>
              </td>
              <td style={s.td}>{parseFechaISO(v.fecha).toLocaleDateString("es-GT", { day: "2-digit", month: "short", year: "numeric" })}</td>
              <td style={s.td}>
                {v.detalles_visita.map(d => (
                  <span key={d.id} style={s.servicioTag}>{d.servicio.nombre}</span>
                ))}
              </td>
              <td style={s.td}><span style={s.totalBadge}>Q{Number(v.total_pagado).toFixed(2)}</span></td>
              <td style={s.td}>
                <span style={s.puntosBadge}><Star size={11} fill="#685681" /> +{v.puntos_ganados} pts</span>
              </td>
              <td style={s.td}>
                <button style={s.deleteBtn} onClick={() => setConfirmando(v)}>
                  <Trash2 size={13} /> Eliminar
                </button>
              </td>
            </tr>
          ))}
          {visitasFiltradas.length === 0 && (
            <tr><td colSpan={6} style={s.emptyRow}>
              {visitas.length === 0 ? "No hay visitas registradas aún" : "No se encontraron visitas con ese filtro"}
            </td></tr>
          )}
        </tbody>
      </table>

      {/* Modal registrar visita */}
      {modal && (
        <div style={s.overlay} onClick={() => setModal(false)}>
          <div style={s.modal} onClick={e => e.stopPropagation()}>
            <h2 style={s.modalTitle}>Registrar visita</h2>
            <form onSubmit={guardar}>
              <div style={s.formGroup}>
                <label style={s.label}>Clienta</label>
                <select style={s.select} value={form.clienta_id} onChange={e => setForm({ ...form, clienta_id: e.target.value })} required>
                  <option value="">Seleccionar clienta...</option>
                  {clientas.map(c => (
                    <option key={c.id} value={c.id}>{c.nombre} ({c.puntos} pts)</option>
                  ))}
                </select>
              </div>

              <div style={s.formGroup}>
                <label style={s.label}>Fecha de la visita</label>
                <input type="date" style={s.input} value={form.fecha} onChange={e => setForm({ ...form, fecha: e.target.value })} required />
              </div>

              <div style={s.formGroup}>
                <label style={s.label}>Servicios realizados</label>
                <div style={s.serviciosGrid}>
                  {servicios.map(sv => {
                    const sel = form.servicio_ids.includes(sv.id);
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

              {form.servicio_ids.length > 0 && (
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
                <button type="button" style={s.cancelBtn} onClick={() => setModal(false)}>Cancelar</button>
                <button type="submit" style={s.saveBtn} disabled={loading}>{loading ? "Guardando..." : "Registrar visita"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal confirmar eliminar */}
      {confirmando && (
        <div style={s.overlay} onClick={() => setConfirmando(null)}>
          <div style={s.confirmModal} onClick={e => e.stopPropagation()}>
            <div style={s.confirmIcon}><Trash2 size={24} color="#dc2626" /></div>
            <h3 style={s.confirmTitle}>¿Eliminar visita?</h3>
            <p style={s.confirmText}>
              Se eliminarán <strong>{confirmando.puntos_ganados} puntos</strong> de{" "}
              <strong>{confirmando.clienta?.nombre}</strong>. Esta acción no se puede deshacer.
            </p>
            <div style={s.modalBtns}>
              <button style={s.cancelBtn} onClick={() => setConfirmando(null)}>Cancelar</button>
              <button style={s.dangerBtn} onClick={eliminar}>Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
