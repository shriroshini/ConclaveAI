import { motion } from "framer-motion";

const STATUS_PROGRESS = {
  waiting:     0,
  researching: 25,
  debating:    60,
  drafting:    85,
  completed:   100,
  error:       100,
};

const STATUS_LABEL = {
  waiting:     "Ready",
  researching: "Researching…",
  debating:    "Debating…",
  drafting:    "Drafting Bill…",
  completed:   "Completed",
  error:       "Error",
};

export default function ProgressBar({ status }) {
  const pct = STATUS_PROGRESS[status] ?? 0;
  const label = STATUS_LABEL[status] ?? status;
  const isError = status === "error";
  const color = isError ? "#EF4444" : status === "completed" ? "#22C55E" : "#3B82F6";

  return (
    <div style={{ padding: "0 32px 0", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#94A3B8", letterSpacing: "0.5px", textTransform: "uppercase" }}>
          Workflow Progress
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 13, color: "#94A3B8" }}>{label}</span>
          <span style={{ fontSize: 14, fontWeight: 700, color }}>
            {pct}%
          </span>
        </div>
      </div>

      <div style={{
        height: 6, background: "rgba(148,163,184,0.1)",
        borderRadius: 99, overflow: "hidden",
      }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          style={{
            height: "100%", borderRadius: 99,
            background: isError
              ? "#EF4444"
              : `linear-gradient(90deg, ${color}, ${status === "completed" ? "#16A34A" : "#6366F1"})`,
            boxShadow: `0 0 12px ${color}80`,
          }}
        />
      </div>

      {/* Step markers */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
        {[
          { label: "Start", pct: 0 },
          { label: "Research", pct: 25 },
          { label: "Debate", pct: 60 },
          { label: "Draft", pct: 85 },
          { label: "Done", pct: 100 },
        ].map(step => (
          <span key={step.label} style={{
            fontSize: 11, color: pct >= step.pct ? color : "#475569",
            fontWeight: pct >= step.pct ? 600 : 400,
            transition: "color 0.4s",
          }}>
            {step.label}
          </span>
        ))}
      </div>
    </div>
  );
}
