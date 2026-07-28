import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Clock, AlertCircle, Circle } from "lucide-react";

const STATUS_CONFIG = {
  idle:      { color: "#475569", bg: "rgba(71,85,105,0.15)",  label: "Ready",     Icon: Circle },
  running:   { color: "#3B82F6", bg: "rgba(59,130,246,0.15)", label: "Running",   Icon: Loader2 },
  completed: { color: "#22C55E", bg: "rgba(34,197,94,0.15)",  label: "Completed", Icon: CheckCircle2 },
  error:     { color: "#EF4444", bg: "rgba(239,68,68,0.15)",  label: "Failed",    Icon: AlertCircle },
};

export default function AgentCard({ icon: AgentIcon, name, description, step, status, timing, index }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.idle;
  const isRunning = status === "running";
  const isDone    = status === "completed";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5, ease: "easeOut" }}
      style={{
        background: isRunning
          ? "linear-gradient(135deg,rgba(59,130,246,0.08),rgba(99,102,241,0.06))"
          : "var(--surface, #1E293B)",
        border: `1px solid ${isRunning ? "rgba(59,130,246,0.4)" : isDone ? "rgba(34,197,94,0.25)" : "rgba(148,163,184,0.1)"}`,
        borderRadius: 16,
        padding: "24px",
        position: "relative",
        overflow: "hidden",
        boxShadow: isRunning ? "0 0 32px rgba(59,130,246,0.15)" : "0 4px 24px rgba(0,0,0,0.3)",
        transition: "all 0.4s ease",
      }}
      className={isRunning ? "pulse" : ""}
    >
      {/* Glow top border */}
      {isRunning && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 2,
          background: "linear-gradient(90deg,transparent,#3B82F6,transparent)",
        }} />
      )}
      {isDone && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 2,
          background: "linear-gradient(90deg,transparent,#22C55E,transparent)",
        }} />
      )}

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: isRunning
            ? "linear-gradient(135deg,rgba(59,130,246,0.25),rgba(99,102,241,0.2))"
            : isDone
            ? "rgba(34,197,94,0.15)"
            : "rgba(148,163,184,0.08)",
          display: "flex", alignItems: "center", justifyContent: "center",
          border: `1px solid ${isRunning ? "rgba(59,130,246,0.3)" : isDone ? "rgba(34,197,94,0.2)" : "rgba(148,163,184,0.1)"}`,
        }}>
          <AgentIcon size={20} color={isRunning ? "#3B82F6" : isDone ? "#22C55E" : "#94A3B8"} />
        </div>

        {/* Status badge */}
        <div style={{
          display: "flex", alignItems: "center", gap: 6,
          background: cfg.bg, borderRadius: 99,
          padding: "4px 12px", fontSize: 12, fontWeight: 600, color: cfg.color,
          border: `1px solid ${cfg.color}30`,
        }}>
          {isRunning
            ? <Loader2 size={11} style={{ animation: "spin 1s linear infinite" }} />
            : <cfg.Icon size={11} />
          }
          {cfg.label}
        </div>
      </div>

      {/* Name + description */}
      <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6, color: isRunning ? "#F8FAFC" : isDone ? "#F8FAFC" : "#94A3B8" }}>
        {name}
      </h3>
      <p style={{ fontSize: 13, color: "#64748B", lineHeight: 1.6, marginBottom: 16 }}>
        {description}
      </p>

      {/* Current step */}
      {step && (
        <div style={{
          fontSize: 12, color: isRunning ? "#93C5FD" : "#64748B",
          background: "rgba(148,163,184,0.06)", borderRadius: 8,
          padding: "8px 12px", marginBottom: 12,
          border: "1px solid rgba(148,163,184,0.08)",
        }}>
          <span style={{ color: "#475569", marginRight: 6 }}>Step:</span>{step}
        </div>
      )}

      {/* Timing */}
      {timing && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#475569" }}>
          <Clock size={12} />
          {timing.duration != null
            ? <span style={{ color: isDone ? "#22C55E" : "#94A3B8" }}>Completed in {timing.duration}s</span>
            : <span>Started {timing.start}</span>
          }
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </motion.div>
  );
}
