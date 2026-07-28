import { motion, AnimatePresence } from "framer-motion";
import { Activity, CheckCircle2, AlertCircle, Zap } from "lucide-react";

function getIcon(message) {
  const m = message?.toLowerCase() ?? "";
  if (m.includes("error") || m.includes("failed")) return <AlertCircle size={13} color="#EF4444" />;
  if (m.includes("completed") || m.includes("finished")) return <CheckCircle2 size={13} color="#22C55E" />;
  if (m.includes("started") || m.includes("sending")) return <Zap size={13} color="#3B82F6" />;
  return <Activity size={13} color="#94A3B8" />;
}

function getColor(message) {
  const m = message?.toLowerCase() ?? "";
  if (m.includes("error") || m.includes("failed")) return "#EF4444";
  if (m.includes("completed") || m.includes("finished")) return "#22C55E";
  if (m.includes("started") || m.includes("sending")) return "#3B82F6";
  return "#475569";
}

export default function ActivityTimeline({ logs, errorLog }) {
  const allEntries = [
    ...(logs ?? []).map(l => ({ ...l, type: "log" })),
    ...(errorLog ?? []).map(e => ({ time: e.time, message: `${e.agent}: ${e.reason}`, type: "error" })),
  ].sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));

  return (
    <div style={{
      background: "#1E293B",
      border: "1px solid rgba(148,163,184,0.1)",
      borderRadius: 16,
      padding: "20px",
      height: "100%",
      minHeight: 400,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
        <Activity size={15} color="#3B82F6" />
        <span style={{ fontSize: 13, fontWeight: 700, color: "#F8FAFC", letterSpacing: "0.3px" }}>
          Activity Timeline
        </span>
        {allEntries.length > 0 && (
          <span style={{
            marginLeft: "auto", fontSize: 11, fontWeight: 600,
            background: "rgba(59,130,246,0.15)", color: "#3B82F6",
            padding: "2px 8px", borderRadius: 99,
          }}>
            {allEntries.length} events
          </span>
        )}
      </div>

      {allEntries.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px 0", color: "#334155" }}>
          <Activity size={28} style={{ marginBottom: 10, opacity: 0.4 }} />
          <p style={{ fontSize: 13 }}>Waiting for workflow to start…</p>
        </div>
      ) : (
        <div style={{ position: "relative" }}>
          {/* Vertical line */}
          <div style={{
            position: "absolute", left: 16, top: 0, bottom: 0,
            width: 1, background: "rgba(148,163,184,0.08)",
          }} />

          <AnimatePresence>
            {allEntries.map((entry, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04, duration: 0.3 }}
                style={{ display: "flex", gap: 12, marginBottom: 16, paddingLeft: 4 }}
              >
                {/* Dot */}
                <div style={{
                  width: 26, height: 26, borderRadius: "50%", flexShrink: 0,
                  background: entry.type === "error"
                    ? "rgba(239,68,68,0.12)"
                    : "rgba(30,41,59,0.9)",
                  border: `1px solid ${getColor(entry.message)}30`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  zIndex: 1, position: "relative",
                }}>
                  {getIcon(entry.message)}
                </div>

                <div style={{ flex: 1, paddingTop: 3 }}>
                  <div style={{ fontSize: 11, color: "#475569", marginBottom: 2, fontFamily: "monospace" }}>
                    {entry.time}
                  </div>
                  <div style={{
                    fontSize: 12, color: entry.type === "error" ? "#FCA5A5" : "#CBD5E1",
                    lineHeight: 1.5,
                  }}>
                    {entry.message}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
