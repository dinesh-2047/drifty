import { Suspense } from "react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductCatalog from "@/components/storefront/ProductCatalog";
import { queryProducts } from "@/lib/queries/storefront";

export const dynamic = "force-dynamic";
export const metadata = { title: "Unisex Thrift" };

export default async function UnisexPage({ searchParams }) {
  const sp = await searchParams;
  const data = await queryProducts({ ...sp, gender: "unisex" });
  return (
    <StorefrontShell>
      <Suspense fallback={null}>
        <ProductCatalog
          initialData={data}
          categories={data.categories}
          collections={data.collections}
          title="Unisex Edit"
          subtitle="Made for whoever pulls it off best. Relaxed & oversized essentials."
          lockedParams={{ gender: "unisex" }}
          accent="#B9A5FF"
        />
      </Suspense>
    </StorefrontShell>
  );
}

