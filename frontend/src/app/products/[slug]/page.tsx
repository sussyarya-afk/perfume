import { notFound } from "next/navigation";
import ProductDetailView from "@/components/catalog/ProductDetailView";
import { api } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  try {
    const product = await api.getProductBySlug(slug);
    return <ProductDetailView product={product} />;
  } catch {
    notFound();
  }
}

