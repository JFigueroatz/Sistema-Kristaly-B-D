import { useState } from "react";
import { User, Lock, Eye, EyeOff, KeyRound, MessageCircle, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  leftPanel: {
    width: "50%",
    position: "relative",
    overflow: "hidden",
  },
  leftImg: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  leftOverlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(0,0,0,0.15)",
  },
  leftBrand: {
    position: "relative",
    zIndex: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "100%",
  },
  brandText: {
    fontFamily: "'Playfair Display', serif",
    fontSize: "3rem",
    fontWeight: 700,
    color: "#fff",
    textShadow: "0 2px 12px rgba(0,0,0,0.3)",
  },
  rightPanel: {
    width: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FCF9F8",
    padding: "48px 32px",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    backgroundColor: "#ffffff",
    borderRadius: "20px",
    boxShadow: "0 8px 40px rgba(0,0,0,0.10)",
    padding: "48px 40px",
  },
  title: {
    fontFamily: "'Playfair Display', serif",
    fontSize: "2.8rem",
    fontWeight: 700,
    color: "#1b1c1c",
    margin: 0,
  },
  subtitle: {
    color: "#7b757e",
    fontSize: "0.875rem",
    marginTop: "6px",
    marginBottom: "32px",
  },
  label: {
    display: "block",
    fontSize: "0.875rem",
    fontWeight: 600,
    color: "#1b1c1c",
    marginBottom: "8px",
  },
  inputWrap: {
    position: "relative",
    marginBottom: "20px",
  },
  inputIcon: {
    position: "absolute",
    left: "14px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#7b757e",
    display: "flex",
  },
  input: {
    width: "100%",
    paddingLeft: "44px",
    paddingRight: "16px",
    paddingTop: "14px",
    paddingBottom: "14px",
    borderRadius: "12px",
    border: "1.5px solid #e0d8e8",
    backgroundColor: "#FDFBF7",
    fontSize: "0.875rem",
    color: "#1b1c1c",
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
  },
  inputPr: {
    paddingRight: "44px",
  },
  eyeBtn: {
    position: "absolute",
    right: "14px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#7b757e",
    display: "flex",
    padding: 0,
  },
  row: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "24px",
  },
  checkLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "0.875rem",
    color: "#49454d",
    cursor: "pointer",
  },
  forgotBtn: {
    background: "none",
    border: "none",
    fontSize: "0.875rem",
    color: "#685681",
    cursor: "pointer",
    padding: 0,
  },
  submitBtn: {
    width: "100%",
    padding: "14px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(to right, #B8A4D4, #F4C4D8)",
    color: "#fff",
    fontWeight: 600,
    fontSize: "0.95rem",
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(184,164,212,0.4)",
    transition: "opacity 0.2s",
  },
  errorBox: {
    backgroundColor: "#fff0f0",
    border: "1px solid #fca5a5",
    color: "#dc2626",
    borderRadius: "10px",
    padding: "10px 14px",
    fontSize: "0.875rem",
    marginBottom: "16px",
  },
  footer: {
    textAlign: "center",
    fontSize: "0.875rem",
    color: "#7b757e",
    marginTop: "32px",
  },
  footerLink: {
    color: "#685681",
    fontWeight: 600,
    cursor: "pointer",
  },
};

function ModalOlvide({ onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ background: "#fff", borderRadius: "20px", padding: "40px 36px", maxWidth: "420px", width: "100%", boxShadow: "0 16px 60px rgba(0,0,0,0.15)", textAlign: "center", position: "relative" }}>
        <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "linear-gradient(135deg, #B8A4D4, #F4C4D8)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <KeyRound size={28} color="#fff" />
        </div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#1b1c1c", margin: "0 0 12px" }}>
          ¿Olvidaste tu contraseña?
        </h2>
        <p style={{ fontSize: "0.9rem", color: "#7b757e", lineHeight: 1.7, margin: "0 0 8px" }}>
          No te preocupes, pasa.
        </p>
        <p style={{ fontSize: "0.9rem", color: "#7b757e", lineHeight: 1.7, margin: "0 0 28px" }}>
          Contáctanos directamente y con gusto te ayudamos a recuperar el acceso a tu cuenta.
        </p>
        <div style={{ background: "#FCF9F8", borderRadius: "12px", padding: "16px 20px", marginBottom: "28px", border: "1.5px solid #f0e8f5" }}>
          <p style={{ margin: "0 0 6px", fontSize: "0.8rem", fontWeight: 700, color: "#685681", letterSpacing: "1px", textTransform: "uppercase" }}>Kristaly B&D</p>
          <p style={{ margin: 0, fontSize: "0.875rem", color: "#1b1c1c", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
            <MessageCircle size={16} color="#685681" />
            <a href="https://wa.me/50212345678" target="_blank" rel="noreferrer" style={{ color: "#685681", fontWeight: 600, textDecoration: "none" }}>+502 1234-5678</a>
          </p>
        </div>
        <button
          onClick={onClose}
          style={{ width: "100%", padding: "13px", borderRadius: "12px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, fontSize: "0.9rem", cursor: "pointer" }}
        >
          Entendido
        </button>
      </div>
    </div>
  );
}

function ModalContacto({ onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ background: "#fff", borderRadius: "20px", padding: "40px 36px", maxWidth: "420px", width: "100%", boxShadow: "0 16px 60px rgba(0,0,0,0.15)", textAlign: "center" }}>
        <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "linear-gradient(135deg, #B8A4D4, #F4C4D8)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <UserPlus size={28} color="#fff" />
        </div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#1b1c1c", margin: "0 0 12px" }}>
          ¿Quieres unirte?
        </h2>
        <p style={{ fontSize: "0.9rem", color: "#7b757e", lineHeight: 1.7, margin: "0 0 8px" }}>
          Las cuentas son creadas directamente por Kristaly B&D.
        </p>
        <p style={{ fontSize: "0.9rem", color: "#7b757e", lineHeight: 1.7, margin: "0 0 28px" }}>
          Escríbenos y con gusto te registramos para que puedas disfrutar de todos los beneficios del sistema.
        </p>
        <div style={{ background: "#FCF9F8", borderRadius: "12px", padding: "16px 20px", marginBottom: "28px", border: "1.5px solid #f0e8f5" }}>
          <p style={{ margin: "0 0 6px", fontSize: "0.8rem", fontWeight: 700, color: "#685681", letterSpacing: "1px", textTransform: "uppercase" }}>Kristaly B&D</p>
          <p style={{ margin: 0, fontSize: "0.875rem", color: "#1b1c1c", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
            <MessageCircle size={16} color="#685681" />
            <a href="https://wa.me/50212345678" target="_blank" rel="noreferrer" style={{ color: "#685681", fontWeight: 600, textDecoration: "none" }}>+502 1234-5678</a>
          </p>
        </div>
        <button
          onClick={onClose}
          style={{ width: "100%", padding: "13px", borderRadius: "12px", border: "none", background: "linear-gradient(to right, #B8A4D4, #F4C4D8)", color: "#fff", fontWeight: 600, fontSize: "0.9rem", cursor: "pointer" }}
        >
          Entendido
        </button>
      </div>
    </div>
  );
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [recordarme, setRecordarme] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [modalOlvide, setModalOlvide] = useState(false);
  const [modalContacto, setModalContacto] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const usuario = await login(form.email, form.password);
      navigate(usuario.rol === "ADMIN" ? "/admin/dashboard" : "/cliente/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Credenciales incorrectas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {modalOlvide && <ModalOlvide onClose={() => setModalOlvide(false)} />}
      {modalContacto && <ModalContacto onClose={() => setModalContacto(false)} />}
      {/* Lado izquierdo — imagen */}
      <div style={styles.leftPanel}>
        <img src="/login-bg.png" alt="KristalyB&D" style={styles.leftImg} />
        <div style={styles.leftOverlay} />
        <div style={styles.leftBrand}>
          <span style={styles.brandText}>KristalyB&D</span>
        </div>
      </div>

      {/* Lado derecho — formulario */}
      <div style={styles.rightPanel}>
        <div style={styles.card}>
          <h1 style={styles.title}>Bienvenida</h1>
          <p style={styles.subtitle}>Inicia sesión para continuar</p>

          {error && <div style={styles.errorBox}>{error}</div>}

          <form onSubmit={handleSubmit}>
            {/* Usuario */}
            <label style={styles.label}>Usuario</label>
            <div style={styles.inputWrap}>
              <span style={styles.inputIcon}>
                <User size={18} />
              </span>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Ingresa tu usuario"
                style={styles.input}
              />
            </div>

            {/* Contraseña */}
            <label style={styles.label}>Contraseña</label>
            <div style={styles.inputWrap}>
              <span style={styles.inputIcon}>
                <Lock size={18} />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Ingresa tu contraseña"
                style={{ ...styles.input, ...styles.inputPr }}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* Recordarme */}
            <div style={styles.row}>
              <label style={styles.checkLabel}>
                <input
                  type="checkbox"
                  checked={recordarme}
                  onChange={(e) => setRecordarme(e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: "#685681" }}
                />
                Recordarme
              </label>
              <button type="button" style={styles.forgotBtn} onClick={() => setModalOlvide(true)}>
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            {/* Botón */}
            <button
              type="submit"
              disabled={loading}
              style={{ ...styles.submitBtn, opacity: loading ? 0.6 : 1 }}
            >
              {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
            </button>
          </form>

          <p style={styles.footer}>
            ¿Aún no tienes cuenta?{" "}
            <span style={styles.footerLink} onClick={() => setModalContacto(true)}>Contacta con Kristaly B&D</span>
          </p>
        </div>
      </div>
    </div>
  );
}

