import { Landmark, Search, Scale, FileText } from "lucide-react";

export default function Footer() {
  return (
    <footer style={{
      borderTop: "1px solid rgba(148,163,184,0.08)",
      padding: "32px",
      textAlign: "center",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 16 }}>
        <div style={{
          width: 24, height: 24, borderRadius: 6,
          background: "linear-gradient(135deg,#3B82F6,#6366F1)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Landmark size={12} color="#fff" />
        </div>
        <span style={{ fontSize: 14, fontWeight: 700, color: "#F8FAFC" }}>ConclaveAI</span>
      </div>

      <p style={{ fontSize: 12, color: "#334155", marginBottom: 16 }}>
        Powered by collaborative AI agents
      </p>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, flexWrap: "wrap" }}>
        {[
          { icon: <Search size={12} />, label: "Research Agent" },
          { icon: <Scale size={12} />,  label: "Debate Agent" },
          { icon: <FileText size={12} />, label: "Bill Draft Agent" },
        ].map(({ icon, label }) => (
          <div key={label} style={{
            display: "flex", alignItems: "center", gap: 6,
            fontSize: 12, color: "#475569",
          }}>
            {icon}{label}
          </div>
        ))}
      </div>

      <p style={{ fontSize: 11, color: "#1E293B", marginTop: 20 }}>
        © 2025 ConclaveAI · Multi-Agent Policy Intelligence
      </p>
    </footer>
  );
}
