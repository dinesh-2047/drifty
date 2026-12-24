import { Suspense } from "react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductCatalog from "@/components/storefront/ProductCatalog";
import { queryProducts } from "@/lib/queries/storefront";

export const dynamic = "force-dynamic";
export const metadata = { title: "Men's Thrift" };

export default async function MenPage({ searchParams }) {
  const sp = await searchParams;
  const data = await queryProducts({ ...sp, gender: "men" });
  return (
    <StorefrontShell>
      <Suspense fallback={null}>
        <ProductCatalog
          initialData={data}
          categories={data.categories}
          collections={data.collections}
          title="Men's Thrift"
          subtitle="Boxy tees, workwear jackets, heavyweight hoodies, and vintage denim."
          lockedParams={{ gender: "men" }}
          accent="#A6DDFF"
        />
      </Suspense>
    </StorefrontShell>
  );
}

