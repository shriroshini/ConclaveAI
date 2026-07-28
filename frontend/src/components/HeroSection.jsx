import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";

export default function HeroSection({ topic, setTopic, onAnalyse, running }) {
  return (
    <section style={{ textAlign: "center", padding: "120px 24px 64px" }}>
      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 28,
          background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.25)",
          borderRadius: 99, padding: "6px 16px", fontSize: 13, color: "#93C5FD" }}
      >
        <Sparkles size={13} />
        Multi-Agent Policy Intelligence Platform
      </motion.div>

      {/* Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        style={{ fontSize: "clamp(2.2rem,5vw,3.6rem)", fontWeight: 800,
          letterSpacing: "-1.5px", lineHeight: 1.15, marginBottom: 20,
          background: "linear-gradient(135deg,#F8FAFC 30%,#94A3B8)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
      >
        🏛️ ConclaveAI
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        style={{ fontSize: "clamp(1rem,2vw,1.2rem)", color: "#94A3B8",
          maxWidth: 520, margin: "0 auto 48px", lineHeight: 1.7 }}
      >
        Generate professional policy recommendations using collaborative AI agents.
      </motion.p>

      {/* Input + Button */}
      <motion.div
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        style={{ maxWidth: 640, margin: "0 auto", display: "flex", flexDirection: "column", gap: 16 }}
      >
        <div style={{ position: "relative" }}>
          <input
            type="text"
            aria-label="Policy topic"
            placeholder="Should India regulate Artificial Intelligence?"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            onKeyDown={e => e.key === "Enter" && onAnalyse()}
            disabled={running}
            style={{
              width: "100%", padding: "18px 24px", fontSize: 16,
              background: "rgba(30,41,59,0.8)", border: "1px solid rgba(148,163,184,0.2)",
              borderRadius: 14, color: "#F8FAFC", outline: "none",
              backdropFilter: "blur(12px)", transition: "border-color 0.2s",
              boxSizing: "border-box",
            }}
            onFocus={e => e.target.style.borderColor = "rgba(59,130,246,0.6)"}
            onBlur={e => e.target.style.borderColor = "rgba(148,163,184,0.2)"}
          />
        </div>

        <motion.button
          whileHover={{ scale: running ? 1 : 1.02 }}
          whileTap={{ scale: running ? 1 : 0.98 }}
          onClick={onAnalyse}
          disabled={running || !topic.trim()}
          aria-label="Analyse policy"
          style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            padding: "16px 32px", fontSize: 16, fontWeight: 600,
            background: running || !topic.trim()
              ? "rgba(59,130,246,0.3)"
              : "linear-gradient(135deg,#3B82F6,#6366F1)",
            border: "none", borderRadius: 14, color: "#fff",
            cursor: running || !topic.trim() ? "not-allowed" : "pointer",
            boxShadow: running || !topic.trim() ? "none" : "0 4px 24px rgba(59,130,246,0.4)",
            transition: "all 0.2s",
          }}
        >
          {running
            ? <><Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} /> Analysing Policy…</>
            : <><Sparkles size={18} /> Analyse Policy <ArrowRight size={16} /></>
          }
        </motion.button>
      </motion.div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </section>
  );
}
