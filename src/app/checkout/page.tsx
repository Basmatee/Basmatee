import { redirect } from "next/navigation";
import CheckoutForm from "@/components/CheckoutForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "إتمام الطلب | بصمتي" };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/register?next=/checkout");
  return <CheckoutForm user={user} />;
}
