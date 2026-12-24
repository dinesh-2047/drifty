import { Suspense } from "react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductCatalog from "@/components/storefront/ProductCatalog";
import { queryProducts } from "@/lib/queries/storefront";

export const dynamic = "force-dynamic";
export const metadata = { title: "New Arrivals" };

export default async function NewArrivalsPage({ searchParams }) {
  const sp = await searchParams;
  const data = await queryProducts({ ...sp, sort: sp.sort || "newest" });
  return (
    <StorefrontShell>
      <Suspense fallback={null}>
        <ProductCatalog
          initialData={data}
          categories={data.categories}
          collections={data.collections}
          title="Fresh Arrivals"
          subtitle="Just steamed, measured, and posted. Once gone, gone."
          accent="#D4FF3F"
        />
      </Suspense>
    </StorefrontShell>
  );
}

