import { Suspense } from "react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductCatalog from "@/components/storefront/ProductCatalog";
import { queryProducts } from "@/lib/queries/storefront";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop All Thrift",
  description: "Browse curated one-of-one vintage, Y2K, and streetwear thrift clothing.",
};

export default async function ShopPage({ searchParams }) {
  const sp = await searchParams;
  const data = await queryProducts(sp);
  return (
    <StorefrontShell>
      <Suspense fallback={<div className="p-12 text-center font-mono">Loading racks...</div>}>
        <ProductCatalog
          initialData={data}
          categories={data.categories}
          collections={data.collections}
          title="Shop All Thrift"
          subtitle="One-of-one vintage, streetwear, and everyday thrift curated across India."
        />
      </Suspense>
    </StorefrontShell>
  );
}

