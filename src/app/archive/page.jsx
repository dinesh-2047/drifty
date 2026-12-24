import { Suspense } from "react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductCatalog from "@/components/storefront/ProductCatalog";
import { queryProducts } from "@/lib/queries/storefront";

export const dynamic = "force-dynamic";
export const metadata = { title: "The Drifty Archive" };

export default async function ArchivePage({ searchParams }) {
  const sp = await searchParams;
  const data = await queryProducts({ ...sp, archive: "true" });

  return (
    <StorefrontShell>
      <Suspense fallback={null}>
        <ProductCatalog
          initialData={data}
          categories={data.categories}
          collections={data.collections}
          title="The Drifty Archive"
          subtitle="A gallery of previously sold 1-of-1 gems. Once gone, gone — tap any piece to discover similar available finds."
          accent="#B9A5FF"
        />
      </Suspense>
    </StorefrontShell>
  );
}

