import type { AgentStatus } from "@/hooks/useAgentStatus";

const LABELS: Record<AgentStatus, string> = {
  checking: "Connecting to the agent",
  online: "Agent online",
  offline: "Agent offline",
};

const DOT: Record<AgentStatus, string> = {
  checking: "bg-signal",
  online: "bg-ok",
  offline: "bg-alert",
};

export default function StatusIndicator({ status }: { status: AgentStatus }) {
  return (
    // role="status" makes screen readers announce changes politely.
    <p role="status" className="flex items-center gap-2 text-sm text-paper/70">
      <span className={`h-2 w-2 rounded-full ${DOT[status]}`} />
      {LABELS[status]}
    </p>
  );
}
