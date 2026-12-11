"use client";

import { useState } from "react";
import { DemoShell } from "./DemoShell";

type Item = { id: number; name: string; qty: number };
type Log = { id: number; action: string; item: string; delta: number; time: string };

const START: Item[] = [
  { id: 1, name: "Argentina Corned Beef", qty: 24 },
  { id: 2, name: "Mighty Bond 5g", qty: 80 },
  { id: 3, name: "Zonrox Bleach", qty: 15 },
];

export function InventoryDemo() {
  const [items, setItems] = useState<Item[]>(START);
  const [logs, setLogs] = useState<Log[]>([
    { id: 1, action: "AddProduct", item: "Argentina Corned Beef", delta: 24, time: "09:12" },
  ]);
  const [selected, setSelected] = useState(1);
  const [amount, setAmount] = useState("1");

  const pushLog = (action: string, item: string, delta: number) => {
    const time = new Date().toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" });
    setLogs((prev) => [{ id: prev.length + 1, action, item, delta, time }, ...prev].slice(0, 8));
  };

  const stockIn = () => {
    const n = parseInt(amount, 10);
    if (!n || n < 1) return;
    const item = items.find((i) => i.id === selected);
    if (!item) return;
    setItems((prev) => prev.map((i) => (i.id === selected ? { ...i, qty: i.qty + n } : i)));
    pushLog("StockIn", item.name, n);
  };

  const stockOut = () => {
    const n = parseInt(amount, 10);
    if (!n || n < 1) return;
    const item = items.find((i) => i.id === selected);
    if (!item || item.qty < n) return;
    setItems((prev) => prev.map((i) => (i.id === selected ? { ...i, qty: i.qty - n } : i)));
    pushLog("StockOut", item.name, -n);
  };

  return (
    <DemoShell
      title="Inventory Management"
      subtitle="Stock in, stock out, and a running transaction log — same idea as the console app."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-white/8 p-4">
          <p className="text-sm text-[#8393ad]">On hand</p>
          <div className="mt-3 space-y-2">
            {items.map((i) => (
              <button
                key={i.id}
                type="button"
                onClick={() => setSelected(i.id)}
                className={`flex w-full justify-between rounded-lg px-3 py-2 text-sm ${
                  selected === i.id ? "bg-cyan-500/15 text-white" : "bg-white/[0.02] text-[#94a3b8]"
                }`}
              >
                <span>{i.name}</span>
                <span>{i.qty} pcs</span>
              </button>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-20 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-2 text-sm text-white"
            />
            <button type="button" onClick={stockIn} className="rounded-lg bg-emerald-500/20 px-3 py-2 text-sm text-emerald-200">
              Stock in
            </button>
            <button type="button" onClick={stockOut} className="rounded-lg bg-rose-500/20 px-3 py-2 text-sm text-rose-200">
              Stock out
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-white/8 p-4">
          <p className="text-sm text-[#8393ad]">Transaction log</p>
          <div className="mt-3 space-y-2 font-mono text-xs">
            {logs.map((l) => (
              <div key={l.id} className="rounded bg-black/30 px-3 py-2 text-[#94a3b8]">
                [{l.time}] {l.action} · {l.item} · {l.delta > 0 ? `+${l.delta}` : l.delta}
              </div>
            ))}
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
