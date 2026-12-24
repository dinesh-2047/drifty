import { Suspense } from "react";
import { notFound } from "next/navigation";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductCatalog from "@/components/storefront/ProductCatalog";
import { queryProducts, safeConnect } from "@/lib/queries/storefront";
import { Collection } from "@/models";

export const dynamic = "force-dynamic";

export default async function CollectionDetailPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const connected = await safeConnect();
  const col = connected ? await Collection.findOne({ slug }).lean() : null;
  if (connected && !col) notFound();

  const data = await queryProducts({ ...sp, collection: slug });
  return (
    <StorefrontShell>
      <Suspense fallback={null}>
        <ProductCatalog
          initialData={data}
          categories={data.categories}
          collections={data.collections}
          title={col?.name || slug.replace(/-/g, " ")}
          subtitle={col?.description || col?.tagline || "Curated Drifty collection."}
          lockedParams={{ collection: slug }}
          accent={col?.accentColor || "#B9A5FF"}
        />
      </Suspense>
    </StorefrontShell>
  );
}

