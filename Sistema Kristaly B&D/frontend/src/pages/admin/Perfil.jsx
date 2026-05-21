import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import AdminLayout from "../../components/AdminLayout";
import { useToast } from "../../context/ToastContext";
import { User, Lock } from "lucide-react";
import api from "../../lib/api";

const s = {
  title: { fontFamily: "'Playfair Display', serif", fontSize: "1.75rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "4px" },
  sub: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "32px" },
  row: { display: "flex", gap: "24px", alignItems: "flex-start" },
  card: { flex: 1, backgroundColor: "#fff", borderRadius: "16px", padding: "28px", boxShadow: "0 2px 16px rgba(0,0,0,0.06)", border: "1.5px solid #f0eded" },
  cardTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.05rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#49454d", marginBottom: "6px" },
  input: { width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", outline: "none", boxSizing: "border-box", backgroundColor: "#FDFBF7", fontFamily: "'Plus Jakarta Sans', sans-serif" },
  inputReadonly: { width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", boxSizing: "border-box", backgroundColor: "#f5f3f5", color: "#7b757e", fontFamily: "'Plus Jakarta Sans', sans-serif" },
  hint: { fontSize: "0.75rem", color: "#7b757e", marginTop: "4px" },
  saveBtn: { padding: "11px 24px", borderRadius: "10px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", fontFamily: "'Plus Jakarta Sans', sans-serif" },
};

export default function AdminPerfil() {
  const { usuario } = useAuth();
  const toast = useToast();
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [loadingPass, setLoadingPass] = useState(false);
  const [formInfo, setFormInfo] = useState({ nombre: "", telefono: "" });
  const [formPass, setFormPass] = useState({ actual: "", nueva: "", confirmar: "" });

  useEffect(() => {
    api.get("/auth/perfil").then(r => {
      setFormInfo({ nombre: r.data.nombre || "", telefono: r.data.telefono || "" });
    }).catch(() => {});
  }, []);

  const guardarInfo = async (e) => {
    e.preventDefault();
    setLoadingInfo(true);
    try {
      await api.put("/admin/perfil", formInfo);
      toast.show("Información actualizada", "success");
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al guardar");
    } finally { setLoadingInfo(false); }
  };

  const cambiarPassword = async (e) => {
    e.preventDefault();
    if (formPass.nueva !== formPass.confirmar)
      return toast.show("Las contraseñas no coinciden");
    if (formPass.nueva.length < 6)
      return toast.show("La nueva contraseña debe tener al menos 6 caracteres");
    setLoadingPass(true);
    try {
      await api.put("/admin/perfil/password", { actual: formPass.actual, nueva: formPass.nueva });
      toast.show("Contraseña actualizada", "success");
      setFormPass({ actual: "", nueva: "", confirmar: "" });
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al cambiar contraseña");
    } finally { setLoadingPass(false); }
  };

  return (
    <AdminLayout>
      <div style={s.title}>Mi perfil</div>
      <p style={s.sub}>Administra tu información de acceso.</p>

      <div style={s.row}>
        <div style={s.card}>
          <div style={s.cardTitle}><User size={16} color="#685681" /> Información personal</div>
          <form onSubmit={guardarInfo}>
            <div style={s.formGroup}>
              <label style={s.label}>Nombre completo</label>
              <input style={s.input} value={formInfo.nombre} onChange={e => setFormInfo({ ...formInfo, nombre: e.target.value })} required />
            </div>
            <div style={s.formGroup}>
              <label style={s.label}>Correo electrónico</label>
              <input style={s.inputReadonly} value={usuario?.email || ""} readOnly />
              <p style={s.hint}>El correo no puede cambiarse.</p>
            </div>
            <div style={s.formGroup}>
              <label style={s.label}>Teléfono</label>
              <input style={s.input} value={formInfo.telefono} onChange={e => setFormInfo({ ...formInfo, telefono: e.target.value })} placeholder="5555-0000" />
            </div>
            <button type="submit" style={s.saveBtn} disabled={loadingInfo}>{loadingInfo ? "Guardando..." : "Guardar cambios"}</button>
          </form>
        </div>

        <div style={s.card}>
          <div style={s.cardTitle}><Lock size={16} color="#685681" /> Cambiar contraseña</div>
          <form onSubmit={cambiarPassword}>
            <div style={s.formGroup}>
              <label style={s.label}>Contraseña actual</label>
              <input type="password" style={s.input} value={formPass.actual} onChange={e => setFormPass({ ...formPass, actual: e.target.value })} required />
            </div>
            <div style={s.formGroup}>
              <label style={s.label}>Nueva contraseña</label>
              <input type="password" style={s.input} value={formPass.nueva} onChange={e => setFormPass({ ...formPass, nueva: e.target.value })} required />
            </div>
            <div style={s.formGroup}>
              <label style={s.label}>Confirmar nueva contraseña</label>
              <input type="password" style={s.input} value={formPass.confirmar} onChange={e => setFormPass({ ...formPass, confirmar: e.target.value })} required />
            </div>
            <button type="submit" style={s.saveBtn} disabled={loadingPass}>{loadingPass ? "Cambiando..." : "Cambiar contraseña"}</button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
