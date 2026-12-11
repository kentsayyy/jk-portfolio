"use client";

import { useState } from "react";
import { DemoShell } from "./DemoShell";

type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  supplier: string;
};

const INITIAL: Product[] = [
  { id: 1, name: "Canned Sardines 155g", price: 28.5, category: "Groceries", supplier: "San Miguel Trading" },
  { id: 2, name: "Instant Coffee 50g", price: 45, category: "Beverages", supplier: "Bicol Distributors" },
  { id: 3, name: "Notebook 80 leaves", price: 32, category: "School supplies", supplier: "Legazpi Paper Co." },
];

export function ProductApiDemo() {
  const [products, setProducts] = useState<Product[]>(INITIAL);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [log, setLog] = useState("GET /api/products → 200 OK (3 items)");

  const addProduct = () => {
    if (!name.trim() || !price) return;
    const p: Product = {
      id: products.length + 1,
      name: name.trim(),
      price: parseFloat(price),
      category: "Uncategorized",
      supplier: "—",
    };
    setProducts((prev) => [...prev, p]);
    setLog(`POST /api/products → 201 Created (id: ${p.id})`);
    setName("");
    setPrice("");
  };

  const remove = (id: number) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setLog(`DELETE /api/products/${id} → 204 No Content`);
  };

  return (
    <DemoShell
      title="Product Management API"
      subtitle="Simulates the REST endpoints — same shapes as the real ASP.NET controllers."
      note="Production API uses EF Core + SQL Server. Swagger lives at /swagger when you run the project locally."
    >
      <div className="mb-4 rounded-xl border border-white/8 bg-black/30 p-3 font-mono text-xs text-[#86efac]">
        {log}
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/8">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/8 bg-white/[0.03] text-[#8393ad]">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Price</th>
              <th className="p-3">Category</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-white/5 text-[#cbd5e1]">
                <td className="p-3">{p.id}</td>
                <td className="p-3">{p.name}</td>
                <td className="p-3">₱{p.price.toFixed(2)}</td>
                <td className="p-3">{p.category}</td>
                <td className="p-3">
                  <button type="button" onClick={() => remove(p.id)} className="text-rose-300 hover:text-rose-200">
                    delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Product name"
          className="flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-sky-500/40"
        />
        <input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price"
          type="number"
          className="w-28 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-sky-500/40"
        />
        <button
          type="button"
          onClick={addProduct}
          className="rounded-lg bg-sky-500/20 px-4 py-2 text-sm text-sky-200 hover:bg-sky-500/30"
        >
          POST product
        </button>
      </div>
    </DemoShell>
  );
}
