import { Suspense } from "react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductCatalog from "@/components/storefront/ProductCatalog";
import { queryProducts } from "@/lib/queries/storefront";

export const dynamic = "force-dynamic";
export const metadata = { title: "Vintage Collection" };

export default async function VintagePage({ searchParams }) {
  const sp = await searchParams;
  const data = await queryProducts({ ...sp, aesthetic: "Vintage" });
  return (
    <StorefrontShell>
      <Suspense fallback={null}>
        <ProductCatalog
          initialData={data}
          categories={data.categories}
          collections={data.collections}
          title="Vintage Vault"
          subtitle="Authentic 90s, Y2K, and archival gems with real patina and stories."
          accent="#FF7849"
        />
      </Suspense>
    </StorefrontShell>
  );
}

