"use client";

import { useState } from "react";
import Link from "next/link";
import { Shuffle, ShoppingBag, ArrowRight } from "lucide-react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { Select, Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ConditionBadge } from "@/components/ui/Badge";
import { AESTHETICS, SIZES } from "@/constants";
import { formatINR } from "@/utils/currency";
import { useCartStore } from "@/store/cart-store";
import { toast } from "sonner";

export default function RoulettePage() {
  const addItem = useCartStore((s) => s.addItem);
  const [size, setSize] = useState("");
  const [aesthetic, setAesthetic] = useState("");
  const [maxBudget, setMaxBudget] = useState("1500");
  const [spinning, setSpinning] = useState(false);
  const [pick, setPick] = useState(null);

  const spin = async () => {
    setSpinning(true);
    try {
      const qs = new URLSearchParams({ mode: "roulette" });
      if (size) qs.set("size", size);
      if (aesthetic) qs.set("aesthetic", aesthetic);
      if (maxBudget) qs.set("maxBudget", maxBudget);
      const res = await fetch(`/api/discover?${qs.toString()}`);
      const json = await res.json();
      setPick(json.data?.product || null);
      if (!json.data?.product) {
        toast.info("No match for that exact combo — widen your filters and spin again!");
      }
    } finally {
      setTimeout(() => setSpinning(false), 350);
    }
  };

  return (
    <StorefrontShell>
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        <div className="p-6 md:p-8 bg-[#D4FF3F] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] text-center space-y-2">
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight">
            Drifty Roulette
          </h1>
          <p className="text-sm md:text-base font-medium max-w-lg mx-auto">
            Can&apos;t decide? Set your size, budget &amp; vibe and let the racks pick a
            random available 1-of-1 piece for you.
          </p>
        </div>

        <div className="p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <Select label="Size" value={size} onChange={(e) => setSize(e.target.value)}>
            <option value="">Any Size</option>
            {SIZES.slice(0, 10).map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Select label="Aesthetic" value={aesthetic} onChange={(e) => setAesthetic(e.target.value)}>
            <option value="">Any Vibe</option>
            {AESTHETICS.map((a) => <option key={a} value={a}>{a}</option>)}
          </Select>
          <Input
            label="Max Budget (₹)"
            type="number"
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
          />
          <Button onClick={spin} loading={spinning} size="md" className="w-full" variant="black">
            <Shuffle className="w-4 h-4" /> Spin Racks
          </Button>
        </div>

        {pick ? (
          <div className="p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[8px_8px_0px_#111111] rounded-[6px] grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="aspect-[4/5] border-[3px] border-[#111111] overflow-hidden bg-[#F3F0E2]">
              <img
                src={pick.images?.[0]?.url || "/placeholder-garment.svg"}
                alt={pick.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-4">
              <ConditionBadge condition={pick.condition} showScore />
              <p className="font-mono text-xs font-bold uppercase text-[#555555]">
                {pick.originalBrand} · Size {pick.labelSize}
              </p>
              <h2 className="text-3xl font-black uppercase leading-tight">{pick.name}</h2>
              <p className="font-mono text-3xl font-bold">{formatINR(pick.sellingPricePaise)}</p>
              <p className="text-sm text-[#333333] line-clamp-3">{pick.description}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  onClick={() => {
                    addItem({
                      productId: pick._id,
                      slug: pick.slug,
                      name: pick.name,
                      brand: pick.originalBrand,
                      imageUrl: pick.images?.[0]?.url || "",
                      labelSize: pick.labelSize,
                      condition: pick.condition,
                      sellingPricePaise: pick.sellingPricePaise,
                      quantity: 1,
                      maxQuantity: 1,
                      isOneOfOne: true,
                    });
                    toast.success("Added roulette pick to bag!");
                  }}
                >
                  <ShoppingBag className="w-4 h-4" /> Cop This Pick
                </Button>
                <Link
                  href={`/product/${pick.slug}`}
                  className="inline-flex items-center gap-1 px-5 py-2.5 bg-[#FFFFFF] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] rounded-[4px] font-bold uppercase text-xs"
                >
                  Details <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </StorefrontShell>
  );
}

