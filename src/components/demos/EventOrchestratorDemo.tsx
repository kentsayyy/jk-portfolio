"use client";

import { useCallback, useEffect, useState } from "react";
import { DemoShell } from "./DemoShell";

type Ev = { id: number; key: string; priority: string; ms: number };

const PRIORITY: Record<string, string> = {
  A: "CRITICAL",
  B: "HIGH",
  C: "MEDIUM",
  D: "LOW",
  H: "HIGH",
};

export function EventOrchestratorDemo() {
  const [events, setEvents] = useState<Ev[]>([]);
  const [heartbeat, setHeartbeat] = useState(0);
  const [running, setRunning] = useState(true);

  const fire = useCallback((key: string) => {
    setEvents((prev) =>
      [
        {
          id: prev.length + 1,
          key,
          priority: PRIORITY[key] ?? "LOW",
          ms: Math.round(performance.now() % 100000),
        },
        ...prev,
      ].slice(0, 12),
    );
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setHeartbeat((h) => h + 1), 2000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toUpperCase();
      if (["A", "B", "C", "D", "H"].includes(k)) fire(k);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fire]);

  return (
    <DemoShell
      title="Event Orchestrator"
      subtitle="Visual stand-in for the Python terminal app — press A/B/C/D or H to queue events."
      note="The real project runs in the terminal with Rich at 60fps, asyncio timers, and thread-safe state."
    >
      <div className="rounded-xl border border-white/8 bg-black/50 p-4 font-mono text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-3 text-[#94a3b8]">
          <span>Heartbeat ticks: {heartbeat}</span>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="rounded bg-white/10 px-2 py-1 text-xs text-white"
          >
            {running ? "Pause heartbeat" : "Resume"}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {["A", "B", "C", "D", "H"].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => fire(k)}
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-rose-100"
            >
              {k} · {PRIORITY[k]}
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-1">
          {events.length === 0 ? (
            <p className="text-[#64748b]">No events yet — try a key or button</p>
          ) : (
            events.map((e) => (
              <div key={e.id} className="text-[#cbd5e1]">
                <span className="text-rose-300">[{e.priority}]</span> key={e.key} @ {e.ms}ms
              </div>
            ))
          )}
        </div>
      </div>
    </DemoShell>
  );
}
