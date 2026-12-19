"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { LogoFull } from "@/components/Logo";

type U = { name: string; isAdmin: boolean } | null;

export default function Header({ user }: { user: U }) {
  const { count } = useCart();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const nav = [
    { href: "/#products", label: "المنتجات" },
    { href: "/#how", label: "كيف تطلب؟" },
    { href: "/#delivery", label: "التوصيل" },
    { href: "/#custom", label: "طلب خاص" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-violet-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
        <Link href="/">
          <LogoFull />
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-bold text-slate-700 md:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-violet-700">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            className="relative rounded-xl bg-violet-50 px-3 py-2 text-sm font-bold text-violet-800 hover:bg-violet-100"
          >
            🛒 السلة
            {count > 0 && (
              <span className="absolute -left-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-amber-500 px-1 text-[11px] text-white">
                {count}
              </span>
            )}
          </Link>
          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              {user.isAdmin && (
                <Link href="/admin" className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-bold text-white">
                  الإدارة
                </Link>
              )}
              <Link href="/account" className="rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100">
                {user.name.split(" ")[0]}
              </Link>
              <button onClick={logout} className="rounded-xl px-3 py-2 text-sm text-slate-500 hover:bg-slate-100">
                خروج
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100">
                دخول
              </Link>
              <Link href="/register" className="rounded-xl bg-violet-700 px-4 py-2 text-sm font-bold text-white hover:bg-violet-800">
                إنشاء حساب
              </Link>
            </div>
          )}
          <button className="rounded-xl p-2 text-2xl md:hidden" onClick={() => setOpen((o) => !o)} aria-label="القائمة">
            ☰
          </button>
        </div>
      </div>
      {open && (
        <div className="space-y-1 border-t border-violet-100 bg-white px-4 py-3 md:hidden" onClick={() => setOpen(false)}>
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-2 font-bold text-slate-700">
              {n.label}
            </Link>
          ))}
          {user ? (
            <>
              {user.isAdmin && (
                <Link href="/admin" className="block rounded-lg px-3 py-2 font-bold">
                  الإدارة
                </Link>
              )}
              <Link href="/account" className="block rounded-lg px-3 py-2 font-bold">
                حسابي وطلباتي
              </Link>
              <button onClick={logout} className="block w-full rounded-lg px-3 py-2 text-right text-slate-500">
                تسجيل الخروج
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="block rounded-lg px-3 py-2 font-bold">
                تسجيل الدخول
              </Link>
              <Link href="/register" className="block rounded-lg bg-violet-700 px-3 py-2 text-center font-bold text-white">
                إنشاء حساب
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
