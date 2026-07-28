import { useState, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import "./index.css";

import Navbar           from "./components/Navbar";
import HeroSection      from "./components/HeroSection";
import ProgressBar      from "./components/ProgressBar";
import WorkflowSection  from "./components/WorkflowSection";
import ActivityTimeline from "./components/ActivityTimeline";
import MetricsBar       from "./components/MetricsBar";
import ReportTabs       from "./components/ReportTabs";
import Footer           from "./components/Footer";

export default function App() {
  const [topic,   setTopic]   = useState("");
  const [state,   setState]   = useState(null);
  const [running, setRunning] = useState(false);
  const esRef = useRef(null);

  /* ── SSE — unchanged logic ── */
  function startSSE() {
    if (esRef.current) esRef.current.close();
    const es = new EventSource("http://localhost:8000/status");
    esRef.current = es;
    es.onmessage = (e) => {
      const data = JSON.parse(e.data);
      setState(data);
      if (data.status === "completed" || data.status === "error") {
        es.close();
        setRunning(false);
      }
    };
    es.onerror = () => { es.close(); setRunning(false); };
  }

  /* ── Analyse — unchanged logic ── */
  async function handleAnalyse() {
    if (!topic.trim() || running) return;
    setState(null);
    setRunning(true);
    startSSE();
    try {
      await fetch("http://localhost:8000/analyse", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ topic }),
      });
    } catch {
      setRunning(false);
    }
  }

  function handleReset() {
    setState(null);
    setTopic("");
    setRunning(false);
    if (esRef.current) esRef.current.close();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const isActive    = running || (state && state.status !== "completed" && state.status !== "error");
  const isCompleted = state?.status === "completed";
  const isError     = state?.status === "error";

  return (
    <div style={{ minHeight: "100vh", background: "#0F172A", color: "#F8FAFC" }}>
      <Navbar />

      {/* Hero — always visible until report is shown */}
      <AnimatePresence>
        {!isCompleted && (
          <motion.div
            key="hero"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            <HeroSection
              topic={topic}
              setTopic={setTopic}
              onAnalyse={handleAnalyse}
              running={running}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress bar — shown while running or on error */}
      <AnimatePresence>
        {(isActive || isError) && state && (
          <motion.div
            key="progress"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{ paddingBottom: 32 }}
          >
            <ProgressBar status={state.status} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live workflow — shown while running */}
      <AnimatePresence>
        {isActive && state && (
          <motion.div
            key="live"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div style={{
              maxWidth: 1200, margin: "0 auto", padding: "0 32px 48px",
              display: "grid",
              gridTemplateColumns: "1fr 340px",
              gap: 24,
              alignItems: "start",
            }}
              className="live-grid"
            >
              <WorkflowSection
                workflowStatus={state.status}
                agentTimings={state.agent_timings}
              />
              <div style={{ position: "sticky", top: 80 }}>
                <ActivityTimeline
                  logs={state.logs}
                  errorLog={state.error_log}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error banner */}
      <AnimatePresence>
        {isError && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              maxWidth: 1200, margin: "0 auto 32px", padding: "0 32px",
            }}
          >
            <div style={{
              background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: 14, padding: "20px 24px",
              display: "flex", alignItems: "flex-start", gap: 12,
            }}>
              <div style={{ fontSize: 20 }}>⚠️</div>
              <div>
                <div style={{ fontWeight: 700, color: "#FCA5A5", marginBottom: 4 }}>Workflow Error</div>
                <div style={{ fontSize: 13, color: "#94A3B8" }}>
                  {state?.error_log?.[0]?.reason ?? "An unexpected error occurred. Please try again."}
                </div>
              </div>
              <button onClick={handleReset} style={{
                marginLeft: "auto", padding: "8px 16px", borderRadius: 8,
                background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)",
                color: "#FCA5A5", fontSize: 13, cursor: "pointer",
              }}>
                Try Again
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Completed report */}
      <AnimatePresence>
        {isCompleted && state && (
          <motion.div
            key="report"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {/* Progress bar at 100% */}
            <div style={{ paddingBottom: 32 }}>
              <ProgressBar status="completed" />
            </div>

            <MetricsBar
              agentTimings={state.agent_timings}
              workflowStatus={state.status}
            />

            {/* Report + Timeline side by side */}
            <div style={{
              maxWidth: 1200, margin: "0 auto",
              display: "grid",
              gridTemplateColumns: "1fr 300px",
              gap: 24,
              padding: "0 32px",
              alignItems: "start",
            }}
              className="report-grid"
            >
              <ReportTabs state={state} onReset={handleReset} />
              <div style={{ position: "sticky", top: 80 }}>
                <ActivityTimeline
                  logs={state.logs}
                  errorLog={state.error_log}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />

      <style>{`
        @media (max-width: 900px) {
          .live-grid, .report-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
