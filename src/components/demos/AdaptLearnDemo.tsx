"use client";

import { useState } from "react";
import { DemoShell } from "./DemoShell";

const MODULES = [
  { name: "Grade 7 — Fractions", students: 32, avg: 68 },
  { name: "Grade 8 — Photosynthesis", students: 28, avg: 81 },
  { name: "Grade 9 — Philippine History", students: 30, avg: 74 },
];

const STRUGGLING = [
  { name: "Maria Santos", module: "Fractions", score: 62 },
  { name: "Jake Rivera", module: "Philippine History", score: 71 },
];

export function AdaptLearnDemo() {
  const [role, setRole] = useState<"teacher" | "student">("teacher");

  return (
    <DemoShell
      title="AdaptLearn PH"
      subtitle="Preview of the teacher dashboard and adaptive recommendations."
      note="Full app uses ASP.NET Identity, SQL Server, and real student accounts. This is a static walkthrough of the main screens."
    >
      <div className="mb-4 flex gap-2">
        {(["teacher", "student"] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={`rounded-lg px-4 py-2 text-sm capitalize ${
              role === r ? "bg-[#d9f27a] text-[#14290f]" : "bg-white/5 text-[#c3d1b4]"
            }`}
          >
            {r} view
          </button>
        ))}
      </div>

      {role === "teacher" ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Students", value: "124" },
              { label: "Active modules", value: "8" },
              { label: "Need review (<75)", value: "14" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
                <p className="text-xs text-[#a9bb98]">{s.label}</p>
                <p className="mt-1 text-2xl font-medium text-white">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-white/8 p-4">
            <p className="text-sm font-medium text-white">Modules</p>
            <div className="mt-3 space-y-2">
              {MODULES.map((m) => (
                <div key={m.name} className="flex justify-between text-sm text-[#c3d1b4]">
                  <span>{m.name}</span>
                  <span>avg {m.avg}% · {m.students} enrolled</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
            <p className="text-sm font-medium text-amber-100">Struggling students</p>
            <div className="mt-3 space-y-2">
              {STRUGGLING.map((s) => (
                <div key={s.name} className="flex justify-between text-sm">
                  <span className="text-[#dfe8d2]">{s.name}</span>
                  <span className="text-amber-200">
                    {s.score}% → <em>Review basic lesson</em>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-white/8 p-5">
          <p className="text-sm text-[#a9bb98]">My Modules</p>
          <div className="mt-4 space-y-3">
            <div className="rounded-lg bg-white/[0.03] p-4">
              <p className="font-medium text-white">Grade 7 — Fractions</p>
              <p className="mt-2 text-sm text-[#c3d1b4]">Last quiz: 62%</p>
              <p className="mt-2 rounded-md bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
                Recommendation: Review basic lesson before the next quiz
              </p>
            </div>
            <div className="rounded-lg bg-white/[0.03] p-4">
              <p className="font-medium text-white">Grade 8 — Photosynthesis</p>
              <p className="mt-2 text-sm text-[#c3d1b4]">Last quiz: 88%</p>
              <p className="mt-2 rounded-md bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
                Recommendation: Proceed to advanced lesson
              </p>
            </div>
          </div>
        </div>
      )}
    </DemoShell>
  );
}
