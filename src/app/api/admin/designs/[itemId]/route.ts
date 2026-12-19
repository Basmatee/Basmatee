import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orderItems } from "@/db/schema";
import { getCurrentUser, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ itemId: string }> }) {
  const user = await getCurrentUser();
  if (!isAdmin(user)) return new Response("forbidden", { status: 403 });
  const { itemId } = await params;
  const rows = await db
    .select({ d: orderItems.designImage })
    .from(orderItems)
    .where(eq(orderItems.id, Number(itemId)))
    .limit(1);
  const d = rows[0]?.d;
  const m = d?.match(/^data:(image\/[a-z+]+);base64,(.+)$/);
  if (!m) return new Response("not found", { status: 404 });
  return new Response(Buffer.from(m[2], "base64"), {
    headers: { "Content-Type": m[1], "Cache-Control": "private, max-age=3600" },
  });
}
