import Link from "next/link";
import { Gift, ShieldCheck } from "lucide-react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { Badge } from "@/components/ui/Misc";

export const metadata = { title: "Drifty Mystery Box" };

const BOXES = [
  { name: "Streetwear Starter Box", price: "₹999", items: "2 curated pieces", bg: "#D4FF3F", note: "1 oversized tee + 1 vintage bottom or cap" },
  { name: "Vintage Vault Box", price: "₹1,799", items: "3 curated pieces", bg: "#B9A5FF", note: "Outerwear layer + top + bottom handpicked by size" },
  { name: "Heavyweight Grail Box", price: "₹2,999", items: "4 curated pieces", bg: "#FF90C2", note: "Includes 1 statement jacket/hoodie + 3 matching staples" },
];

export default function MysteryBoxPage() {
  return (
    <StorefrontShell>
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 space-y-10">
        <div className="p-8 bg-[#111111] text-[#FFFDF5] border-[3px] border-[#111111] shadow-[6px_6px_0px_#D4FF3F] rounded-[6px] space-y-3">
          <Badge tone="lime">Curated Surprise</Badge>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight">
            Drifty Mystery Box
          </h1>
          <p className="text-sm md:text-base text-[#CCCCCC] max-w-2xl">
            Tell us your size, budget &amp; vibe — our stylists hand-pick clean,
            quality-checked pre-owned pieces directly from our curation racks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BOXES.map((box) => (
            <div
              key={box.name}
              className="p-6 border-[3px] border-[#111111] shadow-[5px_5px_0px_#111111] rounded-[6px] flex flex-col gap-3"
              style={{ backgroundColor: box.bg }}
            >
              <Gift className="w-8 h-8" />
              <h2 className="text-2xl font-black uppercase">{box.name}</h2>
              <p className="font-mono text-3xl font-bold">{box.price}</p>
              <p className="font-mono text-xs font-bold uppercase">{box.items}</p>
              <p className="text-sm font-medium flex-1">{box.note}</p>
              <Link
                href="/contact"
                className="mt-2 inline-flex justify-center py-3 bg-[#111111] text-[#D4FF3F] font-bold uppercase text-xs rounded-[4px]"
              >
                Request This Box
              </Link>
            </div>
          ))}
        </div>

        <div className="p-5 bg-[#FFFDF5] border-2 border-[#111111] rounded-[6px] flex items-start gap-3 text-sm">
          <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-black uppercase">Honest Mystery Box Policy</p>
            <p className="text-[#333333] mt-1">
              Every item inside is Grade &ldquo;Very Good&rdquo; or higher, freshly cleaned, and
              matched to your stated measurements. Mystery boxes are final sale except in
              cases of undisclosed damage or wrong size sent.
            </p>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}

