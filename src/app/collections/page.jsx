import Link from "next/link";
import { ArrowRight } from "lucide-react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { EmptyState } from "@/components/ui/Misc";
import { safeConnect } from "@/lib/queries/storefront";
import { Collection } from "@/models";
import { serializeDoc } from "@/utils/helpers";

export const dynamic = "force-dynamic";
export const metadata = { title: "Collections" };

export default async function CollectionsPage() {
  const connected = await safeConnect();
  const collections = connected
    ? serializeDoc(
        await Collection.find({ isVisible: true }).sort({ displayOrder: 1 }).lean()
      )
    : [];

  return (
    <StorefrontShell>
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-10">
        <div className="mb-8 p-6 md:p-8 bg-[#B9A5FF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px]">
          <span className="inline-block mb-2 px-2.5 py-0.5 bg-[#111111] text-[#D4FF3F] font-mono text-xs font-bold uppercase">
            Curated Edits
          </span>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
            Collections
          </h1>
          <p className="mt-2 text-sm md:text-base font-medium max-w-2xl">
            Hand-grouped racks across Vintage, Streetwear, Y2K, Old Money, and Premium Thrift.
          </p>
        </div>

        {collections.length === 0 ? (
          <EmptyState
            title="New collections coming soon"
            description="Curated edits are being put together. Explore the main catalog in the meantime."
            actionHref="/shop"
            actionLabel="Browse Shop"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((col) => (
              <Link
                key={col._id}
                href={`/collections/${col.slug}`}
                className="group relative flex flex-col justify-end min-h-[300px] p-5 border-[3px] border-[#111111] shadow-[5px_5px_0px_#111111] rounded-[6px] overflow-hidden brutal-card-hover"
                style={{ backgroundColor: col.accentColor || "#D4FF3F" }}
              >
                {col.banner?.url ? (
                  <img
                    src={col.banner.url}
                    alt={col.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : null}
                <div className="relative z-10 p-4 bg-[#FFFDF5] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111]">
                  <p className="font-mono text-[10px] font-bold uppercase text-[#555555]">
                    {col.tagline || "CURATED EDIT"}
                  </p>
                  <h2 className="text-2xl font-black uppercase flex items-center justify-between gap-2 mt-0.5">
                    {col.name}
                    <ArrowRight className="w-5 h-5 shrink-0" />
                  </h2>
                  {col.description ? (
                    <p className="text-xs text-[#333333] mt-1 line-clamp-2">
                      {col.description}
                    </p>
                  ) : null}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}

