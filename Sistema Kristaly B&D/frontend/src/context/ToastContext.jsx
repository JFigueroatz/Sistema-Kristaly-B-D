import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle, XCircle, X } from "lucide-react";

const ToastContext = createContext(null);

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback((msg, type = "error") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, msg, type }]);
    setTimeout(() => remove(id), 4500);
  }, [remove]);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={remove} />
    </ToastContext.Provider>
  );
}

const cfg = {
  error:   { border: "#fca5a5", accent: "#ef4444", bg: "#fff5f5", Icon: XCircle,     iconColor: "#ef4444"  },
  success: { border: "#b8a4d4", accent: "#685681", bg: "#faf8fd", Icon: CheckCircle, iconColor: "#685681"  },
};

function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <>
      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateX(40px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
      <div style={{
        position: "fixed", bottom: "28px", right: "28px",
        zIndex: 99999, display: "flex", flexDirection: "column", gap: "10px",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}>
        {toasts.map((t) => {
          const { border, accent, bg, Icon, iconColor } = cfg[t.type] ?? cfg.error;
          return (
            <div key={t.id} style={{
              backgroundColor: bg,
              border: `1.5px solid ${border}`,
              borderLeft: `4px solid ${accent}`,
              borderRadius: "14px",
              padding: "14px 16px",
              boxShadow: "0 6px 24px rgba(0,0,0,0.10)",
              maxWidth: "360px", minWidth: "260px",
              display: "flex", alignItems: "flex-start", gap: "10px",
              animation: "toastIn 0.22s ease",
            }}>
              <Icon size={18} color={iconColor} style={{ flexShrink: 0, marginTop: "1px" }} />
              <span style={{ flex: 1, fontSize: "0.875rem", color: "#1b1c1c", lineHeight: 1.45 }}>
                {t.msg}
              </span>
              <button onClick={() => onDismiss(t.id)} style={{
                background: "none", border: "none", cursor: "pointer",
                color: "#7b757e", padding: 0, flexShrink: 0, display: "flex",
              }}>
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
