import { desc, inArray, sql } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import StatusSelect from "@/components/StatusSelect";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { CURRENCY, regionLabel } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "إدارة الطلبات | بصمتي" };

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!isAdmin(user)) notFound();

  const list = await db.select().from(orders).orderBy(desc(orders.id)).limit(100);
  const items = list.length
    ? await db
        .select({
          id: orderItems.id,
          orderId: orderItems.orderId,
          productName: orderItems.productName,
          options: orderItems.options,
          quantity: orderItems.quantity,
          hasDesign: sql<boolean>`${orderItems.designImage} is not null`,
        })
        .from(orderItems)
        .where(inArray(orderItems.orderId, list.map((o) => o.id)))
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-extrabold">إدارة الطلبات ({list.length})</h1>
      <div className="space-y-4">
        {list.map((o) => (
          <div key={o.id} className="rounded-3xl bg-white p-5 shadow ring-1 ring-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-lg font-extrabold">طلب #{o.id}</div>
              <StatusSelect id={o.id} status={o.status} />
            </div>
            <div className="mt-1 text-xs text-slate-500">{o.createdAt.toLocaleString("ar-EG")}</div>
            <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <b>الاسم:</b> {o.customerName}
              </div>
              <div>
                <b>الهاتف:</b>{" "}
                <a href={`tel:${o.phone}`} dir="ltr" className="text-violet-700">
                  {o.phone}
                </a>
              </div>
              <div className="sm:col-span-2">
                <b>العنوان:</b> {regionLabel(o.region)} — {o.address}
              </div>
              {o.notes && (
                <div className="sm:col-span-2">
                  <b>ملاحظات:</b> {o.notes}
                </div>
              )}
            </div>
            <div className="mt-3 space-y-3">
              {items
                .filter((i) => i.orderId === o.id)
                .map((i) => (
                  <div key={i.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-slate-50 p-3">
                    {i.hasDesign && (
                      <a href={`/api/admin/designs/${i.id}`} target="_blank" rel="noreferrer" download>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`/api/admin/designs/${i.id}`}
                          alt="التصميم"
                          className="h-24 w-32 rounded-lg border bg-[repeating-conic-gradient(#e5e7eb_0_25%,#fff_0_50%)] bg-[length:16px_16px] object-contain"
                        />
                      </a>
                    )}
                    <div className="text-sm">
                      <div className="font-extrabold">
                        {i.productName} × {i.quantity}
                      </div>
                      <div className="text-slate-600">
                        {Object.entries(i.options)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(" · ")}
                      </div>
                      {i.hasDesign && <div className="text-xs text-violet-700">اضغط على الصورة لفتح التصميم بالحجم الكامل</div>}
                    </div>
                  </div>
                ))}
            </div>
            <div className="mt-3 border-t pt-3 text-sm font-bold">
              المجموع {o.subtotal} + توصيل {o.shipping} = <span className="text-violet-800">{o.total} {CURRENCY}</span> (نقداً)
            </div>
          </div>
        ))}
        {list.length === 0 && <p className="text-slate-500">لا توجد طلبات بعد.</p>}
      </div>
    </div>
  );
}
