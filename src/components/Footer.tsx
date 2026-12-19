import Link from "next/link";
import { LogoFull } from "@/components/Logo";
import { REGIONS, WHATSAPP_DISPLAY, whatsappLink } from "@/lib/catalog";

export default function Footer() {
  return (
    <footer className="mt-16 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <div className="rounded-2xl bg-white p-3 inline-block">
            <LogoFull />
          </div>
          <p className="mt-3 text-sm leading-7">
            بصمتي: متجر الطباعة حسب الطلب التابع لمطبعة الفرح. نطبع تصميمك على الهوديات والتي شيرتات والكؤوس والمطرات.
          </p>
        </div>
        <div>
          <h4 className="mb-3 font-extrabold text-white">التوصيل داخل فلسطين</h4>
          <ul className="space-y-1 text-sm">
            {REGIONS.map((r) => (
              <li key={r.id}>
                {r.label}: {r.fee} ₪
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm">الدفع نقداً عند الاستلام</p>
        </div>
        <div>
          <h4 className="mb-3 font-extrabold text-white">تواصل معنا</h4>
          <a
            href={whatsappLink("مرحباً، أريد الاستفسار عن منتجات بصمتي")}
            target="_blank"
            rel="noreferrer"
            className="inline-block rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-600"
          >
            واتساب {WHATSAPP_DISPLAY}
          </a>
          <div className="mt-4 space-y-1 text-sm">
            <Link href="/#products" className="block hover:text-white">
              المنتجات
            </Link>
            <Link href="/account" className="block hover:text-white">
              طلباتي
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} بصمتي — مطبعة الفرح. جميع الحقوق محفوظة.
      </div>
    </footer>
  );
}
