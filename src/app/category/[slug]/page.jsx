import { Suspense } from "react";
import { notFound } from "next/navigation";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductCatalog from "@/components/storefront/ProductCatalog";
import { queryProducts, safeConnect } from "@/lib/queries/storefront";
import { Category } from "@/models";

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const connected = await safeConnect();
  const cat = connected ? await Category.findOne({ slug }).lean() : null;
  const knownSlugs = [
    "t-shirts", "shirts", "hoodies", "sweatshirts", "sweaters",
    "jackets", "jeans", "cargo-pants", "trousers", "shorts",
    "dresses", "shoes", "caps", "bags", "accessories",
  ];
  if (connected && !cat && !knownSlugs.includes(slug)) notFound();

  const data = await queryProducts({ ...sp, category: slug });
  const baseTitle = cat?.name || slug.replace(/-/g, " ");
  const genderLabel =
    sp.gender === "men"
      ? "Men's "
      : sp.gender === "women"
      ? "Women's "
      : sp.gender === "unisex"
      ? "Unisex "
      : "";
  return (
    <StorefrontShell>
      <Suspense fallback={null}>
        <ProductCatalog
          initialData={data}
          categories={data.categories}
          collections={data.collections}
          title={`${genderLabel}${baseTitle}`}
          subtitle={cat?.description || "Curated pieces inspected and measured in cm & inches."}
          lockedParams={{ category: slug }}
          accent={cat?.accentColor || "#D4FF3F"}
        />
      </Suspense>
    </StorefrontShell>
  );
}

