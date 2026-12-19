import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { REGIONS, getProduct, regionFee } from "@/lib/catalog";

export const dynamic = "force-dynamic";

type InItem = {
  productId: string;
  qty: number;
  options?: Record<string, string>;
  design?: string | null;
};

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user)
    return Response.json({ error: "يجب تسجيل الدخول لإتمام الطلب" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ error: "طلب غير صالح" }, { status: 400 });

  const name = String(body.name ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const address = String(body.address ?? "").trim();
  const region = String(body.region ?? "");
  const notes = String(body.notes ?? "").trim().slice(0, 1000);
  const items: InItem[] = Array.isArray(body.items) ? body.items : [];

  if (name.length < 3 || !/^[0-9+\s-]{9,18}$/.test(phone) || address.length < 5)
    return Response.json({ error: "الرجاء إكمال الاسم ورقم الهاتف والعنوان" }, { status: 400 });
  if (!REGIONS.some((r) => r.id === region))
    return Response.json({ error: "منطقة التوصيل غير صالحة" }, { status: 400 });
  if (!items.length || items.length > 30)
    return Response.json({ error: "السلة فارغة" }, { status: 400 });

  const rows: (typeof orderItems.$inferInsert)[] = [];
  let subtotal = 0;
  for (const it of items) {
    const p = getProduct(String(it.productId));
    const qty = Math.floor(Number(it.qty));
    if (!p || !(qty >= 1 && qty <= 100))
      return Response.json({ error: "منتج غير صالح في السلة" }, { status: 400 });
    const design =
      typeof it.design === "string" && it.design.startsWith("data:image/") && it.design.length < 12_000_000
        ? it.design
        : null;
    const options: Record<string, string> = {};
    for (const [k, v] of Object.entries(it.options ?? {}).slice(0, 8)) {
      options[String(k).slice(0, 30)] = String(v).slice(0, 60);
    }
    subtotal += p.price * qty;
    rows.push({
      orderId: 0,
      productId: p.id,
      productName: p.name,
      options,
      quantity: qty,
      unitPrice: p.price,
      designImage: design,
    });
  }
  const shipping = regionFee(region);

  const orderId = await db.transaction(async (tx) => {
    const [o] = await tx
      .insert(orders)
      .values({
        userId: user.id,
        customerName: name,
        phone,
        address,
        region,
        notes: notes || null,
        subtotal,
        shipping,
        total: subtotal + shipping,
      })
      .returning({ id: orders.id });
    await tx.insert(orderItems).values(rows.map((r) => ({ ...r, orderId: o.id })));
    return o.id;
  });

  return Response.json({ ok: true, orderId });
}
