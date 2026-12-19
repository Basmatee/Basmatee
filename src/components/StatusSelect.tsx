"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ORDER_STATUSES } from "@/lib/catalog";

export default function StatusSelect({ id, status }: { id: number; status: string }) {
  const [value, setValue] = useState(status);
  const router = useRouter();
  return (
    <select
      value={value}
      onChange={async (e) => {
        const v = e.target.value;
        setValue(v);
        await fetch(`/api/admin/orders/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: v }),
        });
        router.refresh();
      }}
      className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm font-bold"
    >
      {Object.entries(ORDER_STATUSES).map(([k, l]) => (
        <option key={k} value={k}>
          {l}
        </option>
      ))}
    </select>
  );
}
