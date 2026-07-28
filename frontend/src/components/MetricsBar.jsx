import { motion } from "framer-motion";
import { Search, Scale, FileText, Timer, Bot, Activity } from "lucide-react";

const STATUS_COLOR = {
  waiting:     "#94A3B8",
  researching: "#3B82F6",
  debating:    "#F59E0B",
  drafting:    "#A78BFA",
  completed:   "#22C55E",
  error:       "#EF4444",
};

const STATUS_LABEL = {
  waiting:     "Waiting",
  researching: "Researching",
  debating:    "Debating",
  drafting:    "Drafting",
  completed:   "Completed",
  error:       "Error",
};

function MetricCard({ icon: Icon, label, value, color, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      style={{
        background: "#1E293B",
        border: "1px solid rgba(148,163,184,0.1)",
        borderRadius: 14, padding: "18px 20px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          background: `${color}18`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Icon size={14} color={color} />
        </div>
        <span style={{ fontSize: 12, color: "#64748B", fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: color ?? "#F8FAFC" }}>
        {value ?? "—"}
      </div>
    </motion.div>
  );
}

export default function MetricsBar({ agentTimings, workflowStatus }) {
  const t = agentTimings ?? {};
  const total = Object.values(t).reduce((s, v) => s + (v?.duration ?? 0), 0);
  const color = STATUS_COLOR[workflowStatus] ?? "#94A3B8";

  return (
    <section style={{ padding: "0 32px 40px", maxWidth: 1200, margin: "0 auto" }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Execution Metrics</h2>
      <div className="grid-3" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 14 }}>
        <MetricCard icon={Search}   label="Research Time"  value={t["Research Agent"]?.duration != null ? `${t["Research Agent"].duration}s` : "—"} color="#3B82F6" index={0} />
        <MetricCard icon={Scale}    label="Debate Time"    value={t["Debate Agent"]?.duration   != null ? `${t["Debate Agent"].duration}s`   : "—"} color="#F59E0B" index={1} />
        <MetricCard icon={FileText} label="Bill Time"      value={t["Bill Agent"]?.duration     != null ? `${t["Bill Agent"].duration}s`     : "—"} color="#A78BFA" index={2} />
        <MetricCard icon={Timer}    label="Total Time"     value={total > 0 ? `${total.toFixed(1)}s` : "—"} color="#22C55E" index={3} />
        <MetricCard icon={Bot}      label="Agents"         value="3" color="#94A3B8" index={4} />
        <MetricCard icon={Activity} label="Status"         value={STATUS_LABEL[workflowStatus] ?? "—"} color={color} index={5} />
      </div>
    </section>
  );
}
