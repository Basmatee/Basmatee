import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, hashPassword } from "@/lib/auth";
import { REGIONS } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ error: "طلب غير صالح" }, { status: 400 });

  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const name = String(body.name ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const address = String(body.address ?? "").trim();
  const region = String(body.region ?? "");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return Response.json({ error: "البريد الإلكتروني غير صالح" }, { status: 400 });
  if (password.length < 6)
    return Response.json({ error: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" }, { status: 400 });
  if (name.length < 3) return Response.json({ error: "الرجاء إدخال الاسم الكامل" }, { status: 400 });
  if (!/^[0-9+\s-]{9,18}$/.test(phone))
    return Response.json({ error: "رقم الهاتف غير صالح" }, { status: 400 });
  if (address.length < 5) return Response.json({ error: "الرجاء إدخال العنوان بالتفصيل" }, { status: 400 });
  if (!REGIONS.some((r) => r.id === region))
    return Response.json({ error: "الرجاء اختيار منطقة التوصيل" }, { status: 400 });

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length) return Response.json({ error: "هذا البريد مسجّل مسبقاً" }, { status: 409 });

  const [u] = await db
    .insert(users)
    .values({ email, passwordHash: hashPassword(password), name, phone, address, region })
    .returning({ id: users.id });
  await createSession(u.id);
  return Response.json({ ok: true });
}
