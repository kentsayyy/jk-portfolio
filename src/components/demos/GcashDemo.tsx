"use client";

import { useState } from "react";
import { DemoShell } from "./DemoShell";

export function GcashDemo() {
  const [balance, setBalance] = useState(1250);
  const [verified, setVerified] = useState(false);
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState("Logged in as 09171234567 · Basic tier");

  const cashIn = () => {
    const n = parseFloat(amount);
    if (!n || n <= 0) return;
    setBalance((b) => b + n);
    setMsg(`Cash in ₱${n} — success`);
    setAmount("");
  };

  const send = () => {
    const n = parseFloat(amount);
    if (!verified) {
      setMsg("Verify account first to send money");
      return;
    }
    if (!n || n <= 0) return;
    const fee = 15;
    if (balance < n + fee) {
      setMsg("Insufficient balance (includes ₱15 fee)");
      return;
    }
    setBalance((b) => b - n - fee);
    setMsg(`Sent ₱${n} to 09179876543 · fee ₱15 · category: Transfer`);
    setAmount("");
  };

  return (
    <DemoShell
      title="GCash Bank Simulator"
      subtitle="Wallet flows from the console app — simplified for the browser."
    >
      <div className="mx-auto max-w-sm rounded-2xl border border-white/8 bg-gradient-to-b from-[#1e3a5f] to-[#0c1220] p-6">
        <p className="text-sm text-sky-200">Available balance</p>
        <p className="mt-1 text-4xl font-medium text-white">₱{balance.toFixed(2)}</p>
        <p className="mt-2 text-xs text-[#94a3b8]">{msg}</p>

        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount"
          type="number"
          className="mt-6 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none"
        />

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" onClick={cashIn} className="rounded-xl bg-[#34d399] py-2.5 text-sm font-medium text-[#052e1d]">
            Cash in
          </button>
          <button type="button" onClick={send} className="rounded-xl bg-white/10 py-2.5 text-sm text-white">
            Send
          </button>
        </div>

        {!verified ? (
          <button
            type="button"
            onClick={() => {
              setVerified(true);
              setMsg("Account verified — you can send up to ₱10k/day");
            }}
            className="mt-3 w-full rounded-xl border border-sky-400/30 py-2 text-sm text-sky-200"
          >
            Verify account (demo)
          </button>
        ) : null}
      </div>
    </DemoShell>
  );
}
