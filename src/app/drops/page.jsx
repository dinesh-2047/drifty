import Link from "next/link";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { DropCountdown } from "@/components/storefront/HomeSections";
import { EmptyState, Badge } from "@/components/ui/Misc";
import { safeConnect } from "@/lib/queries/storefront";
import { Drop } from "@/models";
import { serializeDoc } from "@/utils/helpers";

export const dynamic = "force-dynamic";
export const metadata = { title: "Drifty Drops" };

export default async function DropsPage() {
  const connected = await safeConnect();
  const drops = connected
    ? serializeDoc(
        await Drop.find({ isVisible: true }).sort({ releaseAt: -1 }).lean()
      )
    : [];

  return (
    <StorefrontShell>
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-10 space-y-8">
        <div className="p-6 md:p-8 bg-[#D4FF3F] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px]">
          <Badge tone="black" className="mb-2">Limited Editions</Badge>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
            Drifty Drops
          </h1>
          <p className="mt-2 text-sm md:text-base font-medium max-w-2xl">
            Named capsule drops released on real server-enforced schedules. Subscribe for
            drop reminders before the clock hits zero.
          </p>
        </div>

        {drops.length === 0 ? (
          <EmptyState
            title="No drops scheduled yet"
            description="Our next curated capsule drop is in the works. Check back soon."
            actionHref="/shop"
            actionLabel="Browse Shop"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {drops.map((d) => (
              <Link
                key={d._id}
                href={`/drops/${d.slug}`}
                className="group bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[5px_5px_0px_#111111] rounded-[6px] overflow-hidden brutal-card-hover flex flex-col"
              >
                <div className="aspect-[16/9] border-b-[3px] border-[#111111] bg-[#F3F0E2] overflow-hidden flex items-center justify-center">
                  {d.banner?.url ? (
                    <img
                      src={d.banner.url}
                      alt={d.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <span className="font-mono text-sm font-bold uppercase text-[#555555]">
                      {d.name}
                    </span>
                  )}
                </div>
                <div className="p-5 space-y-3 flex-1">
                  <DropCountdown releaseAt={d.releaseAt} />
                  <h2 className="text-2xl font-black uppercase">{d.name}</h2>
                  <p className="text-sm text-[#444444]">{d.subtitle || d.description}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}

