import Link from "next/link";
import WhatsAppRequest from "@/components/WhatsAppRequest";
import { CURRENCY, PRODUCTS, REGIONS } from "@/lib/catalog";

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-900 via-violet-700 to-fuchsia-600 text-white">
        <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-amber-400/30 blur-3xl" />
        <div className="absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-fuchsia-300/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 md:grid-cols-2 md:py-20">
          <div>
            <span className="inline-block rounded-full bg-white/15 px-4 py-1 text-sm font-bold">مطبعة الفرح · بصمتي</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight md:text-5xl">
              اطبع <span className="text-amber-300">بصمتك</span> على كل ما تحب
            </h1>
            <p className="mt-4 max-w-md text-lg leading-8 text-violet-100">
              هوديات، تي شيرتات، كؤوس ومطرات بتصميمك الخاص. صمّم بنفسك وشاهد النتيجة بمجسّم ثلاثي الأبعاد واقعي،
              ونوصّلها لباب بيتك والدفع عند الاستلام.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="#products" className="rounded-2xl bg-amber-400 px-6 py-3 font-extrabold text-violet-950 shadow-lg hover:bg-amber-300">
                ابدأ التصميم الآن
              </Link>
              <Link href="#custom" className="rounded-2xl bg-white/15 px-6 py-3 font-bold hover:bg-white/25">
                منتج غير معروض؟
              </Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-violet-100">
              <li>✓ الدفع عند الاستلام</li>
              <li>✓ توصيل لكل فلسطين</li>
              <li>✓ تصميم حر 100%</li>
            </ul>
          </div>
          <div className="relative mx-auto h-[360px] w-full max-w-md md:h-[420px]">
            {/* eslint-disable @next/next/no-img-element */}
            <img src="/products/hoodie.png" alt="هودي مطبوع" className="absolute right-0 top-0 h-[85%] drop-shadow-2xl" />
            <img src="/products/tshirt.png" alt="تي شيرت" className="absolute -left-2 bottom-0 h-[55%] drop-shadow-2xl" />
            <img
              src="/products/mug-magic.jpg"
              alt="كأس سحري"
              className="absolute bottom-2 right-8 h-[38%] rotate-6 rounded-2xl border-4 border-white shadow-2xl"
            />
            {/* eslint-enable @next/next/no-img-element */}
          </div>
        </div>
      </section>

      {/* Products */}
      <section id="products" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-extrabold text-slate-900">منتجاتنا</h2>
          <p className="mt-2 text-slate-600">اختر المنتج ثم صمّمه كما تريد</p>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6">
          {PRODUCTS.map((p) => (
            <Link
              key={p.id}
              href={`/product/${p.id}`}
              className="group overflow-hidden rounded-3xl bg-white shadow ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="aspect-square overflow-hidden bg-gradient-to-br from-slate-100 to-violet-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.image}
                  alt={p.name}
                  className={`h-full w-full transition duration-500 group-hover:scale-105 ${
                    p.category === "apparel" ? "object-contain p-3" : "object-cover"
                  }`}
                />
              </div>
              <div className="p-4">
                <h3 className="min-h-12 text-sm font-extrabold leading-6 text-slate-900 md:text-base">{p.name}</h3>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xl font-extrabold text-violet-700">
                    {p.price} {CURRENCY}
                  </span>
                  <span className="rounded-full bg-violet-600 px-3 py-1 text-xs font-bold text-white group-hover:bg-amber-500">
                    صمّم الآن
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How */}
      <section id="how" className="scroll-mt-20 bg-white py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="mb-8 text-center text-3xl font-extrabold">كيف تطلب؟</h2>
          <div className="grid gap-5 md:grid-cols-4">
            {[
              ["1", "اختر المنتج", "هودي، تي شيرت، كأس، مطرة أو حافظة حرارية."],
              ["2", "صمّم بنفسك", "أضف نصاً أو صورة وشاهدها مباشرة على مجسّم 3D."],
              ["3", "سجّل حسابك", "بريدك الإلكتروني + الاسم والهاتف والعنوان لإتمام الطلب."],
              ["4", "استلم وادفع", "نوصّل لباب بيتك وتدفع نقداً عند الاستلام."],
            ].map(([n, t, d]) => (
              <div key={n} className="rounded-3xl bg-violet-50 p-6 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-violet-700 text-xl font-extrabold text-white">{n}</div>
                <h3 className="mt-3 text-lg font-extrabold text-violet-900">{t}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Delivery */}
      <section id="delivery" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
        <h2 className="mb-2 text-center text-3xl font-extrabold">رسوم التوصيل</h2>
        <p className="mb-8 text-center text-slate-600">نوصّل داخل فلسطين فقط · الدفع نقداً عند الاستلام</p>
        <div className="grid gap-4 md:grid-cols-3">
          {REGIONS.map((r) => (
            <div key={r.id} className="rounded-3xl bg-white p-6 text-center shadow ring-1 ring-slate-200">
              <div className="text-3xl">🚚</div>
              <h3 className="mt-2 text-lg font-extrabold">{r.label}</h3>
              <div className="mt-1 text-3xl font-extrabold text-amber-500">
                {r.fee} {CURRENCY}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WhatsApp custom */}
      <section id="custom" className="mx-auto max-w-6xl scroll-mt-20 px-4">
        <WhatsAppRequest />
      </section>
    </div>
  );
}
