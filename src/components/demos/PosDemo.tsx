"use client";

import { useMemo, useState } from "react";
import { DemoShell } from "./DemoShell";

type Product = { id: number; name: string; price: number; stock: number };
type CartLine = { product: Product; qty: number };

const CATALOG: Product[] = [
  { id: 1, name: "Lucky Me Pancit Canton", price: 15, stock: 48 },
  { id: 2, name: "Argentina Corned Beef", price: 42, stock: 22 },
  { id: 3, name: "Bear Brand Swak", price: 18, stock: 35 },
  { id: 4, name: "Surf Detergent Sachet", price: 12, stock: 60 },
  { id: 5, name: "Cobra Energy Drink", price: 25, stock: 18 },
  { id: 6, name: "SkyFlakes Crackers", price: 14, stock: 40 },
];

export function PosDemo() {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [receipt, setReceipt] = useState<string | null>(null);
  const [status, setStatus] = useState("Ready — tap a product to add");

  const total = useMemo(
    () => cart.reduce((sum, line) => sum + line.product.price * line.qty, 0),
    [cart],
  );

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((l) => l.product.id === product.id);
      if (existing) {
        return prev.map((l) =>
          l.product.id === product.id ? { ...l, qty: Math.min(l.qty + 1, product.stock) } : l,
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    setStatus(`Added ${product.name}`);
  };

  const checkout = () => {
    if (!cart.length) {
      setStatus("Cart is empty");
      return;
    }
    const lines = cart.map((l) => `${l.qty}x ${l.product.name} .... ₱${l.product.price * l.qty}`);
    setReceipt(
      [
        "AGUILAR SARI-SARI STORE",
        "Purok 4 Market Street",
        "Legazpi City",
        "------------------------",
        ...lines,
        "------------------------",
        `TOTAL: ₱${total}`,
        "",
        "Salamat po!",
      ].join("\n"),
    );
    setCart([]);
    setStatus("Sale complete");
  };

  return (
    <DemoShell
      title="Aguilar Sari-Sari POS"
      subtitle="Web preview of the WPF checkout — browse, cart, receipt."
      note="The real app is a Windows desktop build with thermal printer settings. This demo runs the same flow in the browser."
    >
      <div className="overflow-hidden rounded-2xl border border-white/8 bg-[#102a17]">
        <div className="border-b border-white/8 bg-[#0f766e] px-5 py-4">
          <p className="font-medium text-white">Aguilar Sari-Sari Store</p>
          <p className="text-sm text-teal-100">Purok 4 Market Street · Legazpi City</p>
        </div>

        <div className="grid gap-0 lg:grid-cols-[1.2fr_1fr]">
          <div className="border-b border-white/8 p-4 lg:border-b-0 lg:border-r">
            <p className="mb-3 text-sm text-[#a9bb98]">Products</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {CATALOG.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addToCart(p)}
                  className="rounded-xl border border-white/8 bg-white/[0.02] p-3 text-left transition hover:border-teal-500/30 hover:bg-white/[0.04]"
                >
                  <p className="text-sm font-medium text-white">{p.name}</p>
                  <p className="mt-1 text-sm text-[#d9f27a]">₱{p.price}</p>
                  <p className="text-xs text-[#a9bb98]">{p.stock} in stock</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col p-4">
            <p className="mb-3 text-sm text-[#a9bb98]">Cart</p>
            <div className="flex-1 space-y-2">
              {cart.length === 0 ? (
                <p className="text-sm text-[#a9bb98]">No items yet.</p>
              ) : (
                cart.map((line) => (
                  <div
                    key={line.product.id}
                    className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2 text-sm"
                  >
                    <span className="text-[#dfe8d2]">
                      {line.qty}× {line.product.name}
                    </span>
                    <span className="text-white">₱{line.product.price * line.qty}</span>
                  </div>
                ))
              )}
            </div>
            <div className="mt-4 border-t border-white/8 pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-[#c3d1b4]">Total</span>
                <span className="text-lg font-medium text-white">₱{total}</span>
              </div>
              <button
                type="button"
                onClick={checkout}
                className="mt-3 w-full rounded-lg bg-[#d9f27a] py-2.5 text-sm font-medium text-[#14290f] hover:bg-[#eaffa0]"
              >
                Checkout
              </button>
              <p className="mt-3 text-xs text-[#a9bb98]">{status}</p>
            </div>
          </div>
        </div>
      </div>

      {receipt ? (
        <pre className="mt-6 whitespace-pre-wrap rounded-xl border border-white/8 bg-black/40 p-4 font-mono text-sm text-[#eaffa0]">
          {receipt}
        </pre>
      ) : null}
    </DemoShell>
  );
}
