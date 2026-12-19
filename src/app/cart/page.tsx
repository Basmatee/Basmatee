"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { CURRENCY } from "@/lib/catalog";

export default function CartPage() {
  const { items, ready, subtotal, remove, setQty } = useCart();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-extrabold">🛒 سلة المشتريات</h1>
      {!ready ? null : items.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center shadow ring-1 ring-slate-200">
          <p className="text-lg text-slate-600">سلتك فارغة</p>
          <Link href="/#products" className="mt-4 inline-block rounded-xl bg-violet-700 px-6 py-3 font-bold text-white">
            تصفّح المنتجات
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((it) => (
            <div key={it.key} className="flex flex-col gap-4 rounded-3xl bg-white p-4 shadow ring-1 ring-slate-200 sm:flex-row sm:items-center">
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.image} alt={it.name} className="h-full w-full object-contain" />
                {it.design && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={it.design}
                    alt="التصميم"
                    className="absolute bottom-1 left-1 h-12 w-12 rounded-lg border-2 border-white bg-slate-300 object-contain shadow"
                  />
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-extrabold">{it.name}</h3>
                <div className="mt-1 flex flex-wrap gap-x-4 text-sm text-slate-600">
                  {Object.entries(it.options).map(([k, v]) => (
                    <span key={k}>
                      {k}: <b className="text-slate-800">{v}</b>
                    </span>
                  ))}
                </div>
                <div className="mt-1 text-sm text-violet-700">
                  {it.price} {CURRENCY} للقطعة
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-xl border border-slate-300">
                  <button onClick={() => setQty(it.key, it.qty - 1)} className="px-3 py-1.5 font-bold">
                    −
                  </button>
                  <span className="w-7 text-center font-bold">{it.qty}</span>
                  <button onClick={() => setQty(it.key, it.qty + 1)} className="px-3 py-1.5 font-bold">
                    +
                  </button>
                </div>
                <div className="w-20 text-center font-extrabold">
                  {it.price * it.qty} {CURRENCY}
                </div>
                <button onClick={() => remove(it.key)} className="rounded-lg p-2 text-red-600 hover:bg-red-50" aria-label="حذف">
                  🗑
                </button>
              </div>
            </div>
          ))}
          <div className="rounded-3xl bg-violet-50 p-5">
            <div className="flex items-center justify-between text-lg font-extrabold">
              <span>المجموع (بدون التوصيل)</span>
              <span>
                {subtotal} {CURRENCY}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">تُضاف رسوم التوصيل حسب منطقتك في الخطوة التالية. الدفع عند الاستلام.</p>
            <Link href="/checkout" className="mt-4 block rounded-xl bg-violet-700 py-3 text-center font-extrabold text-white hover:bg-violet-800">
              إتمام الطلب
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
