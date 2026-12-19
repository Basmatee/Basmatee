"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { CURRENCY, REGIONS, regionFee } from "@/lib/catalog";
import type { SessionUser } from "@/lib/auth";

const input =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200";

export default function CheckoutForm({ user }: { user: SessionUser }) {
  const { items, ready, subtotal, clear } = useCart();
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [address, setAddress] = useState(user.address);
  const [region, setRegion] = useState(user.region);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const shipping = regionFee(region);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          address,
          region,
          notes,
          items: items.map((i) => ({ productId: i.productId, qty: i.qty, options: i.options, design: i.design })),
        }),
      });
      const j = await res.json();
      if (!res.ok) {
        setError(j.error || "تعذّر إرسال الطلب");
        return;
      }
      clear();
      router.push(`/account?ordered=${j.orderId}`);
      router.refresh();
    } catch {
      setError("تعذّر الاتصال بالخادم، حاول مرة أخرى");
    } finally {
      setBusy(false);
    }
  };

  if (ready && items.length === 0)
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-lg text-slate-600">سلتك فارغة.</p>
        <Link href="/#products" className="mt-4 inline-block rounded-xl bg-violet-700 px-6 py-3 font-bold text-white">
          تصفّح المنتجات
        </Link>
      </div>
    );

  return (
    <form onSubmit={submit} className="mx-auto grid max-w-5xl gap-6 px-4 py-10 md:grid-cols-[1.3fr_1fr]">
      <div className="space-y-4 rounded-3xl bg-white p-6 shadow ring-1 ring-slate-200">
        <h1 className="text-2xl font-extrabold">بيانات التوصيل</h1>
        <p className="text-sm text-slate-600">
          مسجّل باسم <b dir="ltr">{user.email}</b>. راجع البيانات قبل التأكيد.
        </p>
        <label className="block text-sm font-bold">
          الاسم *
          <input value={name} onChange={(e) => setName(e.target.value)} required minLength={3} className={`${input} mt-1`} />
        </label>
        <label className="block text-sm font-bold">
          رقم الهاتف *
          <input value={phone} onChange={(e) => setPhone(e.target.value)} required dir="ltr" className={`${input} mt-1 text-left`} />
        </label>
        <label className="block text-sm font-bold">
          منطقة التوصيل *
          <select value={region} onChange={(e) => setRegion(e.target.value)} className={`${input} mt-1`}>
            {REGIONS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label} — {r.fee} {CURRENCY}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-bold">
          العنوان *
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} required minLength={5} rows={2} className={`${input} mt-1`} />
        </label>
        <label className="block text-sm font-bold">
          ملاحظات (اختياري)
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className={`${input} mt-1`} />
        </label>
      </div>

      <div className="h-fit space-y-4 rounded-3xl bg-violet-50 p-6 ring-1 ring-violet-200">
        <h2 className="text-xl font-extrabold text-violet-900">ملخص الطلب</h2>
        <ul className="space-y-2 text-sm">
          {items.map((i) => (
            <li key={i.key} className="flex justify-between gap-2">
              <span>
                {i.name} × {i.qty}
                {i.design ? " 🎨" : ""}
              </span>
              <b>
                {i.price * i.qty} {CURRENCY}
              </b>
            </li>
          ))}
        </ul>
        <div className="space-y-1 border-t border-violet-200 pt-3 text-sm">
          <div className="flex justify-between">
            <span>المجموع</span>
            <b>
              {subtotal} {CURRENCY}
            </b>
          </div>
          <div className="flex justify-between">
            <span>التوصيل</span>
            <b>
              {shipping} {CURRENCY}
            </b>
          </div>
          <div className="flex justify-between pt-2 text-xl font-extrabold text-violet-800">
            <span>الإجمالي</span>
            <span>
              {subtotal + shipping} {CURRENCY}
            </span>
          </div>
        </div>
        <div className="rounded-xl bg-white p-3 text-sm font-bold text-emerald-700">💵 الدفع نقداً عند الاستلام</div>
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}
        <button
          disabled={busy || !ready}
          className="w-full rounded-xl bg-violet-700 py-3 font-extrabold text-white hover:bg-violet-800 disabled:opacity-60"
        >
          {busy ? "جارٍ إرسال الطلب…" : "تأكيد الطلب"}
        </button>
      </div>
    </form>
  );
}
