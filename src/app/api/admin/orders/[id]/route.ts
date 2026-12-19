import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!isAdmin(user)) return Response.json({ error: "غير مصرّح" }, { status: 403 });
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const status = String(body?.status ?? "");
  if (!(status in ORDER_STATUSES)) return Response.json({ error: "حالة غير صالحة" }, { status: 400 });
  await db.update(orders).set({ status }).where(eq(orders.id, Number(id)));
  return Response.json({ ok: true });
}
