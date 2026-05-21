import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import ClienteLayout from "../../components/ClienteLayout";
import { useToast } from "../../context/ToastContext";
import { User, Lock, ShieldOff } from "lucide-react";
import api from "../../lib/api";

const s = {
  title: { fontFamily: "'Playfair Display', serif", fontSize: "1.75rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "4px" },
  sub: { color: "#7b757e", fontSize: "0.875rem", marginBottom: "32px" },
  row: { display: "flex", gap: "24px", alignItems: "flex-start" },
  card: { flex: 1, backgroundColor: "#fff", borderRadius: "16px", padding: "28px", boxShadow: "0 2px 16px rgba(0,0,0,0.06)", border: "1.5px solid #f0eded" },
  cardTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.05rem", fontWeight: 700, color: "#1b1c1c", marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" },
  infoGroup: { marginBottom: "16px" },
  infoLabel: { display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#49454d", marginBottom: "6px" },
  infoVal: { display: "block", padding: "11px 14px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", backgroundColor: "#f5f3f5", color: "#7b757e" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#49454d", marginBottom: "6px" },
  input: { width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1.5px solid #e0d8e8", fontSize: "0.875rem", outline: "none", boxSizing: "border-box", backgroundColor: "#FDFBF7", fontFamily: "'Plus Jakarta Sans', sans-serif" },
  saveBtn: { padding: "11px 24px", borderRadius: "10px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", fontFamily: "'Plus Jakarta Sans', sans-serif" },
  lockedBox: { backgroundColor: "#fdf8ff", border: "1.5px solid #e0d8e8", borderRadius: "12px", padding: "20px", textAlign: "center" },
  lockedIcon: { display: "flex", justifyContent: "center", marginBottom: "12px" },
  lockedTitle: { fontFamily: "'Playfair Display', serif", fontWeight: 700, color: "#1b1c1c", marginBottom: "8px" },
  lockedMsg: { fontSize: "0.85rem", color: "#7b757e", lineHeight: 1.6 },
};

export default function Perfil() {
  const { usuario } = useAuth();
  const toast = useToast();
  const [loadingPass, setLoadingPass] = useState(false);
  const [perfil, setPerfil] = useState(null);
  const [formPass, setFormPass] = useState({ actual: "", nueva: "", confirmar: "" });

  useEffect(() => {
    api.get("/auth/perfil").then(r => setPerfil(r.data)).catch(() => {});
  }, []);

  const cambiarPassword = async (e) => {
    e.preventDefault();
    if (formPass.nueva !== formPass.confirmar)
      return toast.show("Las contraseñas no coinciden");
    if (formPass.nueva.length < 6)
      return toast.show("La nueva contraseña debe tener al menos 6 caracteres");
    setLoadingPass(true);
    try {
      await api.put("/cliente/perfil/password", { actual: formPass.actual, nueva: formPass.nueva });
      toast.show("Contraseña actualizada", "success");
      setFormPass({ actual: "", nueva: "", confirmar: "" });
      setPerfil(p => ({ ...p, password_cambiada: true }));
    } catch (err) {
      toast.show(err.response?.data?.error || "Error al cambiar contraseña");
    } finally { setLoadingPass(false); }
  };

  return (
    <ClienteLayout>
      <div style={s.title}>Mi perfil</div>
      <p style={s.sub}>Administra tu información personal.</p>

      <div style={s.row}>
        <div style={s.card}>
          <div style={s.cardTitle}><User size={16} color="#685681" /> Información personal</div>

          <div style={s.infoGroup}>
            <span style={s.infoLabel}>Nombre completo</span>
            <span style={s.infoVal}>{perfil?.nombre || usuario?.nombre || "—"}</span>
          </div>
          <div style={s.infoGroup}>
            <span style={s.infoLabel}>Correo electrónico</span>
            <span style={s.infoVal}>{perfil?.email || usuario?.email || "—"}</span>
          </div>
          <div style={s.infoGroup}>
            <span style={s.infoLabel}>Teléfono</span>
            <span style={s.infoVal}>{perfil?.telefono || <span style={{ color: "#cbc4ce", fontStyle: "italic" }}>No registrado</span>}</span>
          </div>
        </div>

        <div style={s.card}>
          <div style={s.cardTitle}><Lock size={16} color="#685681" /> Cambiar contraseña</div>

          {perfil?.password_cambiada ? (
            <div style={s.lockedBox}>
              <div style={s.lockedIcon}><ShieldOff size={32} color="#B8A4D4" /></div>
              <div style={s.lockedTitle}>Contraseña bloqueada</div>
              <p style={s.lockedMsg}>
                Ya realizaste un cambio de contraseña.<br />
                Para generar una nueva, comunícate con la administradora.
              </p>
            </div>
          ) : (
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
          )}
        </div>
      </div>
    </ClienteLayout>
  );
}
