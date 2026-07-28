import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, Search, Scale, Star, Workflow,
  CheckCircle2, XCircle, Target, Map, TrendingUp,
  Copy, Download, Printer, RotateCcw, Clock,
} from "lucide-react";

/* ── helpers ── */
function renderList(items) {
  if (!items) return null;
  const arr = Array.isArray(items) ? items : [items];
  return arr.map((item, i) => (
    <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
      <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#3B82F6", marginTop: 7, flexShrink: 0 }} />
      <span style={{ fontSize: 14, color: "#CBD5E1", lineHeight: 1.7 }}>{item}</span>
    </div>
  ));
}

function Section({ title, icon: Icon, color = "#3B82F6", children }) {
  return (
    <div style={{
      background: "rgba(148,163,184,0.04)", border: "1px solid rgba(148,163,184,0.08)",
      borderRadius: 12, padding: "20px 22px", marginBottom: 16,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
        <Icon size={15} color={color} />
        <span style={{ fontSize: 13, fontWeight: 700, color, textTransform: "uppercase", letterSpacing: "0.5px" }}>
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}

/* ── Tab panels ── */
function SummaryTab({ bill }) {
  return (
    <div>
      <Section title="Executive Summary" icon={Star} color="#F59E0B">
        <p style={{ fontSize: 14, color: "#CBD5E1", lineHeight: 1.8 }}>{bill?.executiveSummary ?? "—"}</p>
      </Section>
      <Section title="Conclusion" icon={CheckCircle2} color="#22C55E">
        <p style={{ fontSize: 14, color: "#CBD5E1", lineHeight: 1.8 }}>{bill?.conclusion ?? "—"}</p>
      </Section>
    </div>
  );
}

function ResearchTab({ research }) {
  return (
    <div>
      <Section title="Background" icon={Search} color="#3B82F6">
        <p style={{ fontSize: 14, color: "#CBD5E1", lineHeight: 1.8 }}>{research?.background ?? "—"}</p>
      </Section>
      <Section title="Problem Statement" icon={Target} color="#EF4444">
        <p style={{ fontSize: 14, color: "#CBD5E1", lineHeight: 1.8 }}>{research?.problemStatement ?? "—"}</p>
      </Section>
      <Section title="Key Facts" icon={FileText} color="#A78BFA">
        {renderList(research?.keyFacts)}
      </Section>
      <Section title="Stakeholders" icon={FileText} color="#F59E0B">
        {renderList(research?.stakeholders)}
      </Section>
      <Section title="Current Challenges" icon={XCircle} color="#EF4444">
        {renderList(research?.currentChallenges)}
      </Section>
      <Section title="Research Summary" icon={Star} color="#22C55E">
        <p style={{ fontSize: 14, color: "#CBD5E1", lineHeight: 1.8 }}>{research?.researchSummary ?? "—"}</p>
      </Section>
    </div>
  );
}

function DebateTab({ debate }) {
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        {/* Pros */}
        <div style={{
          background: "rgba(34,197,94,0.05)", border: "1px solid rgba(34,197,94,0.2)",
          borderRadius: 12, padding: "20px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <CheckCircle2 size={15} color="#22C55E" />
            <span style={{ fontSize: 13, fontWeight: 700, color: "#22C55E", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Advantages
            </span>
          </div>
          {(debate?.argumentsFor ?? debate?.benefits ?? []).map((item, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 10, alignItems: "flex-start" }}>
              <CheckCircle2 size={13} color="#22C55E" style={{ marginTop: 3, flexShrink: 0 }} />
              <span style={{ fontSize: 13, color: "#CBD5E1", lineHeight: 1.6 }}>{item}</span>
            </div>
          ))}
        </div>

        {/* Cons */}
        <div style={{
          background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.2)",
          borderRadius: 12, padding: "20px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <XCircle size={15} color="#EF4444" />
            <span style={{ fontSize: 13, fontWeight: 700, color: "#EF4444", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Disadvantages
            </span>
          </div>
          {(debate?.argumentsAgainst ?? debate?.risks ?? []).map((item, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 10, alignItems: "flex-start" }}>
              <XCircle size={13} color="#EF4444" style={{ marginTop: 3, flexShrink: 0 }} />
              <span style={{ fontSize: 13, color: "#CBD5E1", lineHeight: 1.6 }}>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <Section title="Overall Analysis" icon={Scale} color="#F59E0B">
        <p style={{ fontSize: 14, color: "#CBD5E1", lineHeight: 1.8 }}>{debate?.overallAnalysis ?? "—"}</p>
      </Section>
      {debate?.suggestedImprovements?.length > 0 && (
        <Section title="Suggested Improvements" icon={TrendingUp} color="#A78BFA">
          {renderList(debate.suggestedImprovements)}
        </Section>
      )}
    </div>
  );
}

function RecommendationTab({ bill }) {
  return (
    <div>
      <div style={{
        background: "linear-gradient(135deg,rgba(59,130,246,0.1),rgba(99,102,241,0.08))",
        border: "1px solid rgba(59,130,246,0.25)", borderRadius: 14, padding: "24px", marginBottom: 16,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <Star size={16} color="#F59E0B" />
          <span style={{ fontSize: 14, fontWeight: 700, color: "#F8FAFC" }}>Final Recommendation</span>
        </div>
        <p style={{ fontSize: 15, color: "#CBD5E1", lineHeight: 1.8 }}>{bill?.finalRecommendation ?? "—"}</p>
      </div>

      <Section title="Policy Objectives" icon={Target} color="#3B82F6">
        {renderList(bill?.policyObjectives)}
      </Section>
      <Section title="Implementation Plan" icon={Map} color="#F59E0B">
        {renderList(bill?.implementationPlan)}
      </Section>
      <Section title="Expected Outcomes" icon={TrendingUp} color="#22C55E">
        {renderList(bill?.expectedOutcomes)}
      </Section>
    </div>
  );
}

function WorkflowTab({ agentTimings, logs, sessionId, topic }) {
  return (
    <div>
      {sessionId && (
        <Section title="Session Info" icon={FileText} color="#94A3B8">
          <div style={{ fontSize: 13, color: "#64748B", fontFamily: "monospace" }}>
            <div style={{ marginBottom: 6 }}><span style={{ color: "#475569" }}>Session ID: </span>{sessionId}</div>
            <div><span style={{ color: "#475569" }}>Topic: </span>{topic}</div>
          </div>
        </Section>
      )}
      {agentTimings && Object.keys(agentTimings).length > 0 && (
        <Section title="Agent Timings" icon={Clock} color="#A78BFA">
          {Object.entries(agentTimings).map(([agent, t]) => (
            <div key={agent} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "10px 0", borderBottom: "1px solid rgba(148,163,184,0.06)",
            }}>
              <span style={{ fontSize: 13, color: "#CBD5E1" }}>{agent}</span>
              <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#64748B" }}>
                <span>Start: {t.start}</span>
                <span>End: {t.end ?? "—"}</span>
                <span style={{ color: "#22C55E", fontWeight: 600 }}>
                  {t.duration != null ? `${t.duration}s` : "—"}
                </span>
              </div>
            </div>
          ))}
        </Section>
      )}
      {logs?.length > 0 && (
        <Section title="Full Execution Log" icon={Workflow} color="#3B82F6">
          <div style={{ maxHeight: 300, overflowY: "auto" }}>
            {logs.map((l, i) => (
              <div key={i} style={{
                display: "flex", gap: 12, padding: "6px 0",
                borderBottom: "1px solid rgba(148,163,184,0.05)", fontSize: 12,
              }}>
                <span style={{ color: "#475569", fontFamily: "monospace", minWidth: 64 }}>{l.time}</span>
                <span style={{ color: "#94A3B8" }}>{l.message}</span>
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

/* ── Main component ── */
const TABS = [
  { id: "summary",        label: "Executive Summary", icon: Star },
  { id: "research",       label: "Research",          icon: Search },
  { id: "debate",         label: "Debate",            icon: Scale },
  { id: "recommendation", label: "Recommendation",    icon: Target },
  { id: "workflow",       label: "Workflow",          icon: Workflow },
];

export default function ReportTabs({ state, onReset }) {
  const [active, setActive] = useState("summary");

  function copyReport() {
    const text = JSON.stringify({ research: state.research, debate: state.debate, bill: state.bill }, null, 2);
    navigator.clipboard.writeText(text);
  }

  function downloadReport() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `conclave-report-${state.sessionId?.slice(0, 8) ?? "report"}.json`;
    a.click(); URL.revokeObjectURL(url);
  }

  function printReport() { window.print(); }

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{ padding: "0 32px 64px", maxWidth: 1200, margin: "0 auto" }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Final Policy Report</h2>
          <p style={{ fontSize: 13, color: "#64748B" }}>
            Generated by 3 collaborative AI agents
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[
            { icon: <Copy size={14} />,       label: "Copy",     fn: copyReport },
            { icon: <Download size={14} />,   label: "Download", fn: downloadReport },
            { icon: <Printer size={14} />,    label: "Print",    fn: printReport },
            { icon: <RotateCcw size={14} />,  label: "Analyse Again", fn: onReset },
          ].map(({ icon, label, fn }) => (
            <button key={label} onClick={fn} style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 16px", borderRadius: 10, fontSize: 13, fontWeight: 500,
              background: label === "Analyse Again"
                ? "linear-gradient(135deg,#3B82F6,#6366F1)"
                : "rgba(148,163,184,0.08)",
              border: "1px solid rgba(148,163,184,0.12)",
              color: label === "Analyse Again" ? "#fff" : "#94A3B8",
              cursor: "pointer", transition: "all 0.2s",
            }}
              onMouseEnter={e => { if (label !== "Analyse Again") { e.currentTarget.style.background = "rgba(148,163,184,0.14)"; e.currentTarget.style.color = "#F8FAFC"; } }}
              onMouseLeave={e => { if (label !== "Analyse Again") { e.currentTarget.style.background = "rgba(148,163,184,0.08)"; e.currentTarget.style.color = "#94A3B8"; } }}
            >
              {icon}{label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab bar */}
      <div style={{
        display: "flex", gap: 2, marginBottom: 24,
        background: "rgba(148,163,184,0.06)", borderRadius: 12, padding: 4,
        overflowX: "auto",
      }}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setActive(id)} style={{
            display: "flex", alignItems: "center", gap: 7,
            padding: "9px 18px", borderRadius: 9, border: "none",
            background: active === id ? "#1E293B" : "transparent",
            color: active === id ? "#F8FAFC" : "#64748B",
            fontSize: 13, fontWeight: active === id ? 600 : 400,
            cursor: "pointer", transition: "all 0.2s", whiteSpace: "nowrap",
            boxShadow: active === id ? "0 2px 8px rgba(0,0,0,0.3)" : "none",
          }}>
            <Icon size={13} color={active === id ? "#3B82F6" : "#475569"} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
        >
          {active === "summary"        && <SummaryTab        bill={state.bill} />}
          {active === "research"       && <ResearchTab       research={state.research} />}
          {active === "debate"         && <DebateTab         debate={state.debate} />}
          {active === "recommendation" && <RecommendationTab bill={state.bill} />}
          {active === "workflow"       && <WorkflowTab       agentTimings={state.agent_timings} logs={state.logs} sessionId={state.sessionId} topic={state.topic} />}
        </motion.div>
      </AnimatePresence>
    </motion.section>
  );
}
