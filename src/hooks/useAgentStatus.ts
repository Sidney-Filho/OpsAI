"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/chat-utils";

export type AgentStatus = "checking" | "online" | "offline";

/**
 * Asks the backend's /health endpoint whether the agent is ready,
 * and checks again every 30 seconds so the indicator stays honest.
 */
export function useAgentStatus(): AgentStatus {
  const [status, setStatus] = useState<AgentStatus>("checking");

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      try {
        const res = await fetch(`${API_URL}/health`);
        const data = await res.json();
        if (!cancelled) setStatus(res.ok && data.agent_ready ? "online" : "offline");
      } catch {
        if (!cancelled) setStatus("offline");
      }
    };

    check();
    const interval = setInterval(check, 30_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return status;
}
