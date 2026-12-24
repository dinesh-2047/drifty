import { notFound } from "next/navigation";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductDetailClient from "@/components/storefront/ProductDetailClient";
import ProductCard from "@/components/storefront/ProductCard";
import { getProductBySlug } from "@/lib/queries/storefront";
import { getAppUrl } from "@/config/env";
import { paiseToRupees } from "@/utils/currency";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data?.product) return { title: "Product Not Found" };
  const p = data.product;
  return {
    title: p.seo?.title || `${p.name} — Size ${p.labelSize}`,
    description: p.seo?.description || p.description?.slice(0, 155),
    openGraph: {
      title: p.name,
      description: p.description?.slice(0, 155),
      images: p.images?.[0]?.url ? [p.images[0].url] : [],
    },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data?.product) notFound();

  const { product, similar, reviews } = data;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description,
    brand: { "@type": "Brand", name: product.originalBrand || "Drifty Vintage" },
    image: (product.images || []).map((i) => i.url),
    offers: {
      "@type": "Offer",
      url: `${getAppUrl()}/product/${product.slug}`,
      priceCurrency: "INR",
      price: paiseToRupees(product.sellingPricePaise),
      availability:
        product.inventoryStatus === "sold_out"
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
      itemCondition: "https://schema.org/UsedCondition",
    },
  };

  return (
    <StorefrontShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient product={product} reviews={reviews} similar={similar} />

      {similar.length > 0 ? (
        <section className="max-w-[1440px] mx-auto px-4 md:px-6 pb-16">
          <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight mb-6 pt-8 border-t-[3px] border-[#111111]">
            Similar Available Finds
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {similar.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </StorefrontShell>
  );
}

