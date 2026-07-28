import { motion } from "framer-motion";
import { Search, Scale, FileText, ChevronDown } from "lucide-react";
import AgentCard from "./AgentCard";

const AGENTS = [
  {
    key: "Research Agent",
    icon: Search,
    name: "Research Agent",
    description: "Gathers background data, key facts, stakeholders, and policy context.",
    activeStatus: "researching",
  },
  {
    key: "Debate Agent",
    icon: Scale,
    name: "Debate & Analysis Agent",
    description: "Analyses arguments for and against, evaluates risks and benefits.",
    activeStatus: "debating",
  },
  {
    key: "Bill Agent",
    icon: FileText,
    name: "Bill Drafting Agent",
    description: "Drafts a structured policy bill with objectives and implementation plan.",
    activeStatus: "drafting",
  },
];

function agentStatus(agentKey, workflowStatus, agentTimings) {
  const timing = agentTimings?.[agentKey];
  if (timing?.duration != null) return "completed";
  const activeMap = {
    researching: "Research Agent",
    debating:    "Debate Agent",
    drafting:    "Bill Agent",
  };
  if (activeMap[workflowStatus] === agentKey) return "running";
  if (workflowStatus === "completed") return "completed";
  return "idle";
}

function FlowArrow({ active }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: 36 }}>
      <motion.div
        animate={active ? { opacity: [0.4, 1, 0.4], y: [0, 4, 0] } : { opacity: 0.2 }}
        transition={active ? { duration: 1.2, repeat: Infinity } : {}}
      >
        <ChevronDown size={22} color={active ? "#3B82F6" : "#334155"} />
      </motion.div>
    </div>
  );
}

export default function WorkflowSection({ workflowStatus, agentTimings }) {
  return (
    <section style={{ padding: "0 32px 48px", maxWidth: 1200, margin: "0 auto" }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        style={{ marginBottom: 24 }}
      >
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Agent Workflow</h2>
        <p style={{ fontSize: 13, color: "#64748B" }}>
          Three specialized agents collaborate through shared memory — no direct communication.
        </p>
      </motion.div>

      <div style={{ maxWidth: 420, margin: "0 auto" }}>
        {AGENTS.map((agent, i) => {
          const status = agentStatus(agent.key, workflowStatus, agentTimings);
          const timing = agentTimings?.[agent.key];
          const isActive = status === "running";

          return (
            <div key={agent.key}>
              <AgentCard
                icon={agent.icon}
                name={agent.name}
                description={agent.description}
                step={isActive ? `Processing with ${agent.name}…` : null}
                status={status}
                timing={timing}
                index={i}
              />
              {i < AGENTS.length - 1 && (
                <FlowArrow active={isActive || status === "completed"} />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
