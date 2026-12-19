import Link from "next/link";
import { desc, eq, inArray, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { CURRENCY, ORDER_STATUSES, regionLabel } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "حسابي وطلباتي | بصمتي" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ ordered?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  const { ordered } = await searchParams;

  const myOrders = await db.select().from(orders).where(eq(orders.userId, user.id)).orderBy(desc(orders.id));
  const items = myOrders.length
    ? await db
        .select({
          id: orderItems.id,
          orderId: orderItems.orderId,
          productName: orderItems.productName,
          options: orderItems.options,
          quantity: orderItems.quantity,
          unitPrice: orderItems.unitPrice,
          hasDesign: sql<boolean>`${orderItems.designImage} is not null`,
        })
        .from(orderItems)
        .where(inArray(orderItems.orderId, myOrders.map((o) => o.id)))
    : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      {ordered && (
        <div className="mb-6 rounded-3xl bg-emerald-50 p-6 text-emerald-900 ring-1 ring-emerald-200">
          <h2 className="text-xl font-extrabold">🎉 تم استلام طلبك رقم #{ordered}</h2>
          <p className="mt-1 text-sm">سنتواصل معك على رقم هاتفك لتأكيد الطلب، والدفع نقداً عند الاستلام.</p>
        </div>
      )}
      <div className="mb-6 rounded-3xl bg-white p-6 shadow ring-1 ring-slate-200">
        <h1 className="text-2xl font-extrabold">حسابي</h1>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">الاسم</dt>
            <dd className="font-bold">{user.name}</dd>
          </div>
          <div>
            <dt className="text-slate-500">البريد الإلكتروني</dt>
            <dd className="font-bold" dir="ltr" style={{ textAlign: "right" }}>
              {user.email}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">الهاتف</dt>
            <dd className="font-bold" dir="ltr" style={{ textAlign: "right" }}>
              {user.phone}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">العنوان</dt>
            <dd className="font-bold">
              {regionLabel(user.region)} — {user.address}
            </dd>
          </div>
        </dl>
      </div>

      <h2 className="mb-3 text-xl font-extrabold">طلباتي</h2>
      {myOrders.length === 0 ? (
        <div className="rounded-3xl bg-white p-8 text-center text-slate-600 shadow ring-1 ring-slate-200">
          لا توجد طلبات بعد.{" "}
          <Link href="/#products" className="font-bold text-violet-700">
            ابدأ التصميم
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {myOrders.map((o) => (
            <div key={o.id} className="rounded-3xl bg-white p-5 shadow ring-1 ring-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-extrabold">طلب #{o.id}</div>
                <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-800">
                  {ORDER_STATUSES[o.status] ?? o.status}
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-500">{o.createdAt.toLocaleString("ar-EG")}</div>
              <ul className="mt-3 space-y-1 text-sm">
                {items
                  .filter((i) => i.orderId === o.id)
                  .map((i) => (
                    <li key={i.id} className="flex justify-between gap-2">
                      <span>
                        {i.productName} × {i.quantity}{" "}
                        <span className="text-slate-500">({Object.values(i.options).join("، ")})</span>
                        {i.hasDesign ? " 🎨" : ""}
                      </span>
                      <b>
                        {i.unitPrice * i.quantity} {CURRENCY}
                      </b>
                    </li>
                  ))}
              </ul>
              <div className="mt-3 flex flex-wrap justify-between gap-2 border-t pt-3 text-sm">
                <span>
                  التوصيل ({regionLabel(o.region)}): {o.shipping} {CURRENCY}
                </span>
                <span className="font-extrabold text-violet-800">
                  الإجمالي: {o.total} {CURRENCY} (نقداً عند الاستلام)
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
