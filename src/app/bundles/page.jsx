import Link from "next/link";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { EmptyState, Badge } from "@/components/ui/Misc";
import { safeConnect } from "@/lib/queries/storefront";
import { Bundle } from "@/models";
import { serializeDoc } from "@/utils/helpers";
import { formatINR } from "@/utils/currency";

export const dynamic = "force-dynamic";
export const metadata = { title: "Outfit Bundles" };

export default async function BundlesPage() {
  const connected = await safeConnect();
  const bundles = connected
    ? serializeDoc(
        await Bundle.find({ isActive: true }).populate("productIds").lean()
      )
    : [];

  return (
    <StorefrontShell>
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-10 space-y-8">
        <div className="p-6 md:p-8 bg-[#FF90C2] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px]">
          <h1 className="text-3xl md:text-5xl font-black uppercase">Drifty Bundles</h1>
          <p className="mt-2 text-sm md:text-base font-medium max-w-2xl">
            Curated multi-piece outfit combos at discounted prices. Availability of every
            piece is verified live before checkout.
          </p>
        </div>

        {bundles.length === 0 ? (
          <EmptyState
            title="New bundles dropping soon"
            description="Check out our individual pieces or spin Drifty Roulette to build your own fit."
            actionHref="/shop"
            actionLabel="Browse Shop"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bundles.map((b) => {
              const items = b.productIds || [];
              const sumPaise = items.reduce((s, p) => s + (p?.sellingPricePaise || 0), 0);
              const discounted = Math.round(sumPaise * (1 - (b.discountPercent || 15) / 100));
              return (
                <div key={b._id} className="p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[5px_5px_0px_#111111] rounded-[6px] space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge tone="lime">SAVE {b.discountPercent}%</Badge>
                    <Badge tone="lavender">{b.aesthetic}</Badge>
                  </div>
                  <h2 className="text-2xl font-black uppercase">{b.name}</h2>
                  <p className="text-sm text-[#444444]">{b.description}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {items.slice(0, 3).map((p) => (
                      <Link key={p._id} href={`/product/${p.slug}`} className="block aspect-[4/5] border-2 border-[#111111] overflow-hidden">
                        <img src={p.images?.[0]?.url || "/placeholder-garment.svg"} alt={p.name} className="w-full h-full object-cover" />
                      </Link>
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t-2 border-dashed border-[#111111]">
                    <div className="font-mono">
                      <span className="text-xl font-bold">{formatINR(discounted)}</span>
                      <span className="ml-2 text-xs line-through text-[#666666]">{formatINR(sumPaise)}</span>
                    </div>
                    <Link href="/shop" className="px-4 py-2 bg-[#111111] text-[#D4FF3F] font-mono text-xs font-bold uppercase rounded-[4px]">
                      Shop Pieces
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}

