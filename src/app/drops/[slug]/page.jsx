import { notFound } from "next/navigation";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductCard from "@/components/storefront/ProductCard";
import { DropCountdown } from "@/components/storefront/HomeSections";
import DropRemindForm from "@/components/storefront/DropRemindForm";
import { safeConnect } from "@/lib/queries/storefront";
import { Drop, Product } from "@/models";
import { serializeDoc } from "@/utils/helpers";

export const dynamic = "force-dynamic";

export default async function DropDetailPage({ params }) {
  const { slug } = await params;
  const connected = await safeConnect();
  if (!connected) notFound();

  const drop = await Drop.findOne({ slug }).lean();
  if (!drop) notFound();

  const isLive = new Date(drop.releaseAt) <= new Date() || drop.status === "live";
  const products = isLive
    ? serializeDoc(
        await Product.find({
          $or: [{ dropId: drop._id }, { _id: { $in: drop.productIds || [] } }],
          isPublished: true,
        }).lean()
      )
    : [];

  return (
    <StorefrontShell>
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-10 space-y-10">
        <div
          className="p-8 border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] space-y-4"
          style={{ backgroundColor: drop.accentColor || "#D4FF3F" }}
        >
          <DropCountdown releaseAt={drop.releaseAt} />
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight leading-none">
            {drop.name}
          </h1>
          <p className="text-base font-medium max-w-2xl">
            {drop.description || drop.subtitle}
          </p>
          {!isLive ? (
            <div className="pt-2 space-y-2">
              <p className="font-mono text-xs font-bold uppercase">
                This drop unlocks server-side at {new Date(drop.releaseAt).toLocaleString("en-IN")}.
              </p>
              <DropRemindForm slug={drop.slug} />
            </div>
          ) : null}
        </div>

        {isLive ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        ) : (
          <div className="p-12 bg-[#FFFFFF] border-[3px] border-dashed border-[#111111] text-center">
            <p className="font-black uppercase text-xl">Drop locked until release time</p>
            <p className="text-sm text-[#555555] mt-1">
              Subscribe above to get notified the second it goes live.
            </p>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}

