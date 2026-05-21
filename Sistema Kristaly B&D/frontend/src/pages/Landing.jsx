import { useNavigate } from "react-router-dom";
import { Sparkles, CalendarCheck, Gift, Star } from "lucide-react";

const C = {
  purple: "#685681",
  purpleLight: "#B8A4D4",
  pink: "#F4C4D8",
  cream: "#FCF9F8",
  dark: "#1b1c1c",
  muted: "#7b757e",
};

const servicios = [
  {
    icon: <Sparkles size={28} color={C.purple} />,
    nombre: "Servicios de uñas",
    desc: "Acrílicas, soft gel, gel, baño de acrílico y pedicure. Resultados que duran y te hacen brillar.",
  },
  {
    icon: <CalendarCheck size={28} color={C.purple} />,
    nombre: "Agenda tu cita online",
    desc: "Reserva tu espacio desde donde estés, elige el servicio y el horario que más te convenga.",
  },
  {
    icon: <Gift size={28} color={C.purple} />,
    nombre: "Sistema de puntos",
    desc: "Cada visita suma puntos. Acumula y canjéalos por servicios gratis o descuentos especiales.",
  },
  {
    icon: <Star size={28} color={C.purple} />,
    nombre: "Recomendaciones para ti",
    desc: "Recibe sugerencias personalizadas según tu historial y tendencias para lucir siempre increíble.",
  },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", background: C.cream, minHeight: "100vh" }}>

      {/* HERO */}
      <section style={{ position: "relative", height: "100vh", overflow: "hidden" }}>
        <img
          src="/login-bg.png"
          alt="KristalyB&D"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.25) 60%, rgba(28,20,35,0.7) 100%)" }} />

        {/* Navbar */}
        <nav style={{ position: "relative", zIndex: 10, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "28px 60px" }}>
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.6rem", fontWeight: 700, color: "#fff", letterSpacing: "0.5px" }}>
            KristalyB&D
          </span>
          <button
            onClick={() => navigate("/login")}
            style={{ background: "rgba(255,255,255,0.15)", border: "1.5px solid rgba(255,255,255,0.6)", color: "#fff", borderRadius: "50px", padding: "10px 28px", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", backdropFilter: "blur(8px)", transition: "background 0.2s" }}
            onMouseOver={e => e.currentTarget.style.background = "rgba(255,255,255,0.28)"}
            onMouseOut={e => e.currentTarget.style.background = "rgba(255,255,255,0.15)"}
          >
            Iniciar Sesión
          </button>
        </nav>

        {/* Hero content */}
        <div style={{ position: "relative", zIndex: 10, height: "calc(100% - 100px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 24px" }}>
          <p style={{ color: C.pink, fontSize: "0.875rem", fontWeight: 600, letterSpacing: "3px", textTransform: "uppercase", marginBottom: "16px" }}>
            Salón de Belleza
          </p>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(3rem, 7vw, 5.5rem)", fontWeight: 700, color: "#fff", margin: "0 0 20px", lineHeight: 1.1, textShadow: "0 2px 20px rgba(0,0,0,0.3)" }}>
            Kristaly<span style={{ color: C.pink }}> B&D</span>
          </h1>
          <p style={{ color: "rgba(255,255,255,0.85)", fontSize: "clamp(1rem, 2vw, 1.2rem)", maxWidth: "520px", lineHeight: 1.6, marginBottom: "40px" }}>
            Tu belleza, nuestra pasión. Agenda tu cita, acumula puntos y vive una experiencia única.
          </p>
          <button
            onClick={() => navigate("/login")}
            style={{ background: `linear-gradient(to right, ${C.purpleLight}, ${C.pink})`, border: "none", color: "#fff", borderRadius: "50px", padding: "16px 48px", fontSize: "1rem", fontWeight: 700, cursor: "pointer", boxShadow: "0 8px 30px rgba(184,164,212,0.5)", letterSpacing: "0.5px", transition: "transform 0.2s, box-shadow 0.2s" }}
            onMouseOver={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 12px 36px rgba(184,164,212,0.65)"; }}
            onMouseOut={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 8px 30px rgba(184,164,212,0.5)"; }}
          >
            Comenzar ahora
          </button>
        </div>

        {/* Scroll indicator */}
        <div style={{ position: "absolute", bottom: "32px", left: "50%", transform: "translateX(-50%)", zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
          <span style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.75rem", letterSpacing: "2px", textTransform: "uppercase" }}>Descubre más</span>
          <div style={{ width: "1px", height: "40px", background: "linear-gradient(to bottom, rgba(255,255,255,0.6), transparent)" }} />
        </div>
      </section>

      {/* SERVICIOS */}
      <section style={{ padding: "100px 60px", background: "#fff" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <p style={{ color: C.purple, fontSize: "0.8rem", fontWeight: 700, letterSpacing: "3px", textTransform: "uppercase", textAlign: "center", marginBottom: "12px" }}>
            Lo que ofrecemos
          </p>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 4vw, 2.8rem)", fontWeight: 700, color: C.dark, textAlign: "center", margin: "0 0 60px" }}>
            Servicios pensados para ti
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "28px" }}>
            {servicios.map((s) => (
              <div
                key={s.nombre}
                style={{ background: C.cream, borderRadius: "20px", padding: "36px 28px", display: "flex", flexDirection: "column", gap: "14px", border: "1.5px solid #f0e8f5", transition: "transform 0.2s, box-shadow 0.2s", cursor: "default" }}
                onMouseOver={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(184,164,212,0.2)"; }}
                onMouseOut={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
              >
                <div style={{ width: "56px", height: "56px", borderRadius: "16px", background: `linear-gradient(135deg, ${C.purpleLight}22, ${C.pink}33)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {s.icon}
                </div>
                <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.15rem", fontWeight: 700, color: C.dark, margin: 0 }}>{s.nombre}</h3>
                <p style={{ fontSize: "0.875rem", color: C.muted, margin: 0, lineHeight: 1.6 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section style={{ background: `linear-gradient(135deg, ${C.purple}, #9b7bb8)`, padding: "80px 60px", textAlign: "center" }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 4vw, 2.5rem)", fontWeight: 700, color: "#fff", margin: "0 0 16px" }}>
          ¿Lista para tu próxima visita?
        </h2>
        <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "1rem", marginBottom: "36px", maxWidth: "480px", margin: "0 auto 36px" }}>
          Inicia sesión y agenda tu cita en menos de un minuto.
        </p>
        <button
          onClick={() => navigate("/login")}
          style={{ background: "#fff", border: "none", color: C.purple, borderRadius: "50px", padding: "16px 48px", fontSize: "1rem", fontWeight: 700, cursor: "pointer", boxShadow: "0 8px 24px rgba(0,0,0,0.15)", transition: "transform 0.2s" }}
          onMouseOver={e => e.currentTarget.style.transform = "translateY(-2px)"}
          onMouseOut={e => e.currentTarget.style.transform = "translateY(0)"}
        >
          Ingresar al sistema
        </button>
      </section>

      {/* FOOTER */}
      <footer style={{ background: `linear-gradient(to right, ${C.purpleLight}33, ${C.pink}33)`, borderTop: `1.5px solid ${C.pink}`, padding: "32px 60px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", color: C.purple, fontWeight: 700 }}>KristalyB&D</span>
        <span style={{ fontSize: "0.8rem", color: C.muted }}>© 2026 Kristaly B&D · Todos los derechos reservados</span>
      </footer>
    </div>
  );
}
