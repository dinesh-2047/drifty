import { Suspense } from "react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductCatalog from "@/components/storefront/ProductCatalog";
import { queryProducts } from "@/lib/queries/storefront";

export const dynamic = "force-dynamic";
export const metadata = { title: "Women's Thrift" };

export default async function WomenPage({ searchParams }) {
  const sp = await searchParams;
  const data = await queryProducts({ ...sp, gender: "women" });
  return (
    <StorefrontShell>
      <Suspense fallback={null}>
        <ProductCatalog
          initialData={data}
          categories={data.categories}
          collections={data.collections}
          title="Women's Thrift"
          subtitle="Y2K tops, vintage dresses, knit sweaters, and oversized outer layers."
          lockedParams={{ gender: "women" }}
          accent="#FF90C2"
        />
      </Suspense>
    </StorefrontShell>
  );
}

