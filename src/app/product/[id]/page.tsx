import Link from "next/link";
import { notFound } from "next/navigation";
import Designer from "@/components/Designer";
import WhatsAppRequest from "@/components/WhatsAppRequest";
import { PRODUCTS, getProduct } from "@/lib/catalog";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="mb-4 text-sm text-slate-500">
        <Link href="/" className="hover:text-violet-700">
          الرئيسية
        </Link>{" "}
        / <span className="text-slate-800">{product.name}</span>
      </nav>
      <Designer key={product.id} product={product} />
      <div className="mt-12">
        <WhatsAppRequest />
      </div>
    </div>
  );
}
