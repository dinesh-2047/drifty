import { Suspense } from "react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductCatalog from "@/components/storefront/ProductCatalog";
import { queryProducts } from "@/lib/queries/storefront";

export const dynamic = "force-dynamic";
export const metadata = { title: "Search Thrift" };

export default async function SearchPage({ searchParams }) {
  const sp = await searchParams;
  const data = await queryProducts(sp);
  return (
    <StorefrontShell>
      <Suspense fallback={null}>
        <ProductCatalog
          initialData={data}
          categories={data.categories}
          collections={data.collections}
          title={sp.q ? `Results for "${sp.q}"` : "Search All Thrift"}
          subtitle="Search by brand, item, aesthetic, color, or SKU."
          accent="#FFFDF5"
        />
      </Suspense>
    </StorefrontShell>
  );
}

