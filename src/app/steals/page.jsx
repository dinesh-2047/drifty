import { Suspense } from "react";
import Link from "next/link";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductCatalog from "@/components/storefront/ProductCatalog";
import { queryProducts } from "@/lib/queries/storefront";

export const dynamic = "force-dynamic";
export const metadata = { title: "Drifty Steals" };

export default async function StealsPage({ searchParams }) {
  const sp = await searchParams;
  const max = Number(sp.max) || 499;
  const data = await queryProducts({ ...sp, maxPrice: max });

  return (
    <StorefrontShell>
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 pt-8 flex flex-wrap gap-2">
        {[299, 499, 999].map((cap) => (
          <Link
            key={cap}
            href={`/steals?max=${cap}`}
            className={`px-4 py-2 border-2 border-[#111111] rounded-[4px] font-mono text-xs font-bold uppercase shadow-[3px_3px_0px_#111111] ${
              max === cap ? "bg-[#111111] text-[#D4FF3F]" : "bg-[#FFFDF5]"
            }`}
          >
            Under ₹{cap}
          </Link>
        ))}
      </div>
      <Suspense fallback={null}>
        <ProductCatalog
          initialData={data}
          categories={data.categories}
          collections={data.collections}
          title={`Drifty Steals — Under ₹${max}`}
          subtitle="High-style pre-owned heat that won't dent your wallet."
          accent="#FF7849"
        />
      </Suspense>
    </StorefrontShell>
  );
}

