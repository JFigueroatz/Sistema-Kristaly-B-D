import { useState, useEffect } from "react";
import { Plus, Pencil, Star, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import AdminLayout from "../../components/AdminLayout";
import { useToast } from "../../context/ToastContext";
import api from "../../lib/api";

const s = {
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px" },
  title: { fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "#1b1c1c", margin: 0 },
  subtitle: { color: "#7b757e", fontSize: "0.875rem", marginTop: "4px" },
  newBtn: { display: "flex", alignItems: "center", gap: "8px", padding: "10px 20px", borderRadius: "12px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", boxShadow: "0 4px 12px rgba(184,164,212,0.35)" },
  grid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px", marginBottom: "40px" },
  card: { backgroundColor: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 16px rgba(0,0,0,0.07)", position: "relative" },
  badge: (activo) => ({ display: "inline-block", padding: "3px 10px", borderRadius: "20px", fontSize: "0.72rem", fontWeight: 600, backgroundColor: activo ? "#dcfce7" : "#fee2e2", color: activo ? "#16a34a" : "#dc2626", marginBottom: "12px" }),
  cardActions: { display: "flex", gap: "6px", position: "absolute", top: "16px", right: "16px" },
  iconBtn: { background: "none", border: "1.5px solid #e0d8e8", borderRadius: "8px", padding: "5px 8px", cursor: "pointer", color: "#685681", display: "flex", alignItems: "center" },
  deleteIconBtn: { background: "#fff5f5", border: "1.5px solid #fca5a5", borderRadius: "8px", padding: "5px 8px", cursor: "pointer", color: "#dc2626", display: "flex", alignItems: "center" },
  toggleBtn: (activo) => ({ display: "flex", alignItems: "center", gap: "4px", padding: "5px 10px", borderRadius: "8px", border: "none", backgroundColor: activo ? "#fee2e2" : "#dcfce7", color: activo ? "#dc2626" : "#16a34a", fontWeight: 600, fontSize: "0.75rem", cursor: "pointer" }),
  pointsRow: { display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" },
  points: { fontSize: "2rem", fontWeight: 700, color: "#685681", fontFamily: "'Playfair Display', serif" },
  ptLabel: { fontSize: "0.75rem", color: "#7b757e" },
  name: { fontWeight: 700, fontSize: "0.95rem", color: "#1b1c1c", marginBottom: "4px" },
  desc: { fontSize: "0.82rem", color: "#7b757e", lineHeight: 1.5 },
  overlay: { position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "440px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)" },
  confirmModal: { backgroundColor: "#fff", borderRadius: "20px", padding: "36px", width: "100%", maxWidth: "380px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)", textAlign: "center" },
  confirmIcon: { width: "56px", height: "56px", borderRadius: "50%", backgroundColor: "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" },
  confirmTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.25rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "8px" },
  confirmText: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "24px" },
  modalTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "24px" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#49454d", marginBottom: "6px" },
  input: { width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", outline: "none", boxSizing: "border-box", backgroundColor: "#FDFBF7" },
  modalBtns: { display: "flex", gap: "10px", marginTop: "24px" },
  saveBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, cursor: "pointer" },
  cancelBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "1.5px solid #e0d8e8", backgroundColor: "#fff", color: "#49454d", fontWeight: 600, cursor: "pointer" },
  dangerBtn: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", backgroundColor: "#dc2626", color: "#fff", fontWeight: 600, cursor: "pointer" },
};

const EMPTY = { nombre: "", descripcion: "", puntos_requeridos: "" };

export default function Beneficios() {
  const [beneficios, setBeneficios] = useState([]);
  const [modal, setModal] = useState(false);
  const [confirmando, setConfirmando] = useState(null);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const cargar = async () => { const { data } = await api.get("/admin/beneficios"); setBeneficios(data); };
  useEffect(() => { cargar(); }, []);

  const abrirNuevo = () => { setEditando(null); setForm(EMPTY); setModal(true); };
  const abrirEditar = (b) => { setEditando(b); setForm({ nombre: b.nombre, descripcion: b.descripcion || "", puntos_requeridos: b.puntos_requeridos }); setModal(true); };

  const guardar = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      if (editando) await api.put(`/admin/beneficios/${editando.id}`, form);
      else await api.post("/admin/beneficios", form);
      setModal(false); cargar();
    } catch (err) { toast.show(err.response?.data?.error || "Error"); }
    finally { setLoading(false); }
  };

  const toggleActivo = async (b) => {
    try { await api.put(`/admin/beneficios/${b.id}`, { activo: !b.activo }); cargar(); }
    catch (err) { toast.show(err.response?.data?.error || "Error al cambiar estado"); }
  };

  const eliminar = async () => {
    if (!confirmando) return;
    try {
      await api.delete(`/admin/beneficios/${confirmando.id}`);
      setConfirmando(null); cargar();
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al eliminar");
      setConfirmando(null);
    }
  };

  return (
    <AdminLayout>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Catálogo de Beneficios</h1>
          <p style={s.subtitle}>Administra el programa de fidelización y configura nuevas recompensas.</p>
        </div>
        <button style={s.newBtn} onClick={abrirNuevo}><Plus size={16} /> Nuevo beneficio</button>
      </div>

      <div style={s.grid}>
        {beneficios.map(b => (
          <div key={b.id} style={s.card}>
            <div style={s.cardActions}>
              <button style={s.iconBtn} onClick={() => abrirEditar(b)}><Pencil size={14} /></button>
              <button style={s.deleteIconBtn} onClick={() => setConfirmando(b)}><Trash2 size={14} /></button>
              <button style={s.toggleBtn(b.activo)} onClick={() => toggleActivo(b)}>
                {b.activo ? <><ToggleLeft size={14}/> Desact.</> : <><ToggleRight size={14}/> Activar</>}
              </button>
            </div>
            <span style={s.badge(b.activo)}>{b.activo ? "Activo" : "Inactivo"}</span>
            <div style={s.pointsRow}>
              <Star size={16} color="#B8A4D4" fill="#B8A4D4" />
              <span style={s.points}>{b.puntos_requeridos}</span>
              <span style={s.ptLabel}>puntos</span>
            </div>
            <div style={s.name}>{b.nombre}</div>
            <div style={s.desc}>{b.descripcion || "Sin descripción"}</div>
          </div>
        ))}
      </div>

      {/* Modal crear/editar */}
      {modal && (
        <div style={s.overlay} onClick={() => setModal(false)}>
          <div style={s.modal} onClick={e => e.stopPropagation()}>
            <h2 style={s.modalTitle}>{editando ? "Editar beneficio" : "Nuevo beneficio"}</h2>
            <form onSubmit={guardar}>
              <div style={s.formGroup}><label style={s.label}>Nombre del beneficio</label><input style={s.input} value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} required /></div>
              <div style={s.formGroup}><label style={s.label}>Descripción</label><textarea style={{...s.input, height:"80px", resize:"none"}} value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} /></div>
              <div style={s.formGroup}><label style={s.label}>Puntos requeridos</label><input type="number" min="1" style={s.input} value={form.puntos_requeridos} onChange={e => setForm({...form, puntos_requeridos: e.target.value})} required /></div>
              <div style={s.modalBtns}>
                <button type="button" style={s.cancelBtn} onClick={() => setModal(false)}>Cancelar</button>
                <button type="submit" style={s.saveBtn} disabled={loading}>{loading ? "Guardando..." : "Guardar"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal confirmación eliminar */}
      {confirmando && (
        <div style={s.overlay} onClick={() => setConfirmando(null)}>
          <div style={s.confirmModal} onClick={e => e.stopPropagation()}>
            <div style={s.confirmIcon}><Trash2 size={24} color="#dc2626" /></div>
            <h3 style={s.confirmTitle}>¿Eliminar beneficio?</h3>
            <p style={s.confirmText}>Estás a punto de eliminar <strong>{confirmando.nombre}</strong>. Esta acción no se puede deshacer.</p>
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
