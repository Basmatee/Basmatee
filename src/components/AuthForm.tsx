"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { REGIONS } from "@/lib/catalog";

const input =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200";

export default function AuthForm({ mode, next }: { mode: "login" | "register"; next: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isReg = mode === "register";

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    setBusy(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const j = await res.json();
      if (!res.ok) {
        setError(j.error || "حدث خطأ، حاول مرة أخرى");
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setError("تعذّر الاتصال بالخادم");
    } finally {
      setBusy(false);
    }
  };

  const nextQ = next !== "/" ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <div className="rounded-3xl bg-white p-6 shadow-lg ring-1 ring-slate-200 md:p-8">
        <h1 className="text-2xl font-extrabold text-violet-800">{isReg ? "إنشاء حساب جديد" : "تسجيل الدخول"}</h1>
        <p className="mt-1 text-sm text-slate-600">
          {isReg
            ? "التسجيل بالبريد الإلكتروني إلزامي لإتمام عملية الشراء، وسنستخدم بياناتك لتوصيل طلباتك."
            : "أدخل بريدك الإلكتروني وكلمة المرور."}
        </p>
        <form onSubmit={submit} className="mt-5 space-y-4">
          {isReg && (
            <label className="block text-sm font-bold">
              الاسم الكامل *
              <input name="name" required minLength={3} className={`${input} mt-1`} autoComplete="name" />
            </label>
          )}
          <label className="block text-sm font-bold">
            البريد الإلكتروني *
            <input name="email" type="email" required dir="ltr" className={`${input} mt-1 text-left`} autoComplete="email" />
          </label>
          <label className="block text-sm font-bold">
            كلمة المرور *
            <input
              name="password"
              type="password"
              required
              minLength={6}
              dir="ltr"
              className={`${input} mt-1 text-left`}
              autoComplete={isReg ? "new-password" : "current-password"}
            />
          </label>
          {isReg && (
            <>
              <label className="block text-sm font-bold">
                رقم الهاتف *
                <input name="phone" type="tel" required dir="ltr" placeholder="05XXXXXXXX" className={`${input} mt-1 text-left`} autoComplete="tel" />
              </label>
              <label className="block text-sm font-bold">
                منطقة التوصيل *
                <select name="region" required defaultValue="" className={`${input} mt-1`}>
                  <option value="" disabled>
                    اختر المنطقة
                  </option>
                  {REGIONS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label} — رسوم التوصيل {r.fee} ₪
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-bold">
                العنوان بالتفصيل *
                <textarea name="address" required minLength={5} rows={2} placeholder="المدينة / البلدة، الحي، الشارع، أقرب معلم" className={`${input} mt-1`} />
              </label>
            </>
          )}
          {error && <p className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}
          <button
            disabled={busy}
            className="w-full rounded-xl bg-violet-700 py-3 font-extrabold text-white hover:bg-violet-800 disabled:opacity-60"
          >
            {busy ? "…" : isReg ? "إنشاء الحساب" : "دخول"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-600">
          {isReg ? (
            <>
              لديك حساب؟{" "}
              <Link href={`/login${nextQ}`} className="font-bold text-violet-700">
                سجّل الدخول
              </Link>
            </>
          ) : (
            <>
              ليس لديك حساب؟{" "}
              <Link href={`/register${nextQ}`} className="font-bold text-violet-700">
                أنشئ حساباً
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
