import HomeExperience from "@/components/home/HomeExperience";
import { api } from "@/lib/api";
import type { Collection, Product } from "@/types/perfume";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let products: Product[] = [];
  let collections: Collection[] = [];

  try {
    [products, collections] = await Promise.all([
      api.getProducts(),
      api.getCollections(),
    ]);
  } catch {
    products = [];
    collections = [];
  }

  return <HomeExperience products={products} collections={collections} />;
}

