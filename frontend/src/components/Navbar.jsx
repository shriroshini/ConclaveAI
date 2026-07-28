import { motion } from "framer-motion";
import { Landmark, BookOpen, Info, Workflow } from "lucide-react";

export default function Navbar() {
  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 32px", height: 60,
        background: "rgba(15,23,42,0.88)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(148,163,184,0.1)",
      }}
      role="navigation"
      aria-label="Main navigation"
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: "linear-gradient(135deg,#3B82F6,#6366F1)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Landmark size={16} color="#fff" />
        </div>
        <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.3px" }}>ConclaveAI</span>
        <span style={{
          fontSize: 10, fontWeight: 600, color: "#3B82F6",
          background: "rgba(59,130,246,0.12)", padding: "2px 7px",
          borderRadius: 99, border: "1px solid rgba(59,130,246,0.25)",
          letterSpacing: "0.5px", textTransform: "uppercase",
        }}>Beta</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {[
          { icon: <Workflow size={14} />, label: "Workflow" },
          { icon: <BookOpen size={14} />, label: "Docs" },
          { icon: <Info size={14} />, label: "About" },
        ].map(({ icon, label }) => (
          <button key={label} aria-label={label} style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "6px 14px", borderRadius: 8, border: "none",
            background: "transparent", color: "#94A3B8",
            fontSize: 13, fontWeight: 500, cursor: "pointer", transition: "all 0.2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(148,163,184,0.08)"; e.currentTarget.style.color = "#F8FAFC"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#94A3B8"; }}
          >{icon}{label}</button>
        ))}
      </div>
    </motion.nav>
  );
}
