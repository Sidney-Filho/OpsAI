"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/chat-utils";

export type AgentStatus = "checking" | "online" | "offline";

/**
 * Asks the backend's /health endpoint whether the agent is ready,
 * and checks again every intervalMS milliseconds (30s by default, minimum 5s). Returns "checking" while the first request is in flight.
 */
export function useAgentStatus(intervalMs = 30_000): AgentStatus {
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
    const safeInterval = Number.isFinite(intervalMs) ? Math.max(intervalMs, 5_000) : 30_000;
    const interval = setInterval(check, safeInterval);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [intervalMs]);

  return status;
}
