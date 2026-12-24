"use client";

import { useState } from "react";
import { Ruler } from "lucide-react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductCard from "@/components/storefront/ProductCard";
import { Input, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Misc";
import { toast } from "sonner";

export default function FitFinderPage() {
  const [chest, setChest] = useState("106");
  const [waist, setWaist] = useState("");
  const [fit, setFit] = useState("oversized");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const findMatches = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const qs = new URLSearchParams({ mode: "fit_finder", fit });
      if (chest) qs.set("chest", chest);
      if (waist) qs.set("waist", waist);
      const res = await fetch(`/api/discover?${qs.toString()}`);
      const json = await res.json();
      setResults(json.data?.products || []);
      if (!json.data?.products?.length) toast.info("Try widening your measurement range.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StorefrontShell>
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-10 space-y-8">
        <div className="p-6 md:p-8 bg-[#A6DDFF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px]">
          <span className="inline-flex items-center gap-1.5 mb-2 px-2.5 py-0.5 bg-[#111111] text-[#D4FF3F] font-mono text-xs font-bold uppercase">
            <Ruler className="w-3.5 h-3.5" /> Drifty Fit Finder
          </span>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
            Skip the Label Guesswork.
          </h1>
          <p className="mt-2 text-sm md:text-base font-medium max-w-2xl">
            Vintage S, M, L tags lie. Enter your body chest or waist measurements in cm to
            match real flat-lay garment measurements across our available stock.
          </p>
        </div>

        <form
          onSubmit={findMatches}
          className="p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
        >
          <Input
            label="Your Chest (cm)"
            type="number"
            placeholder="e.g. 102"
            value={chest}
            onChange={(e) => setChest(e.target.value)}
          />
          <Input
            label="Your Waist (cm)"
            type="number"
            placeholder="e.g. 81"
            value={waist}
            onChange={(e) => setWaist(e.target.value)}
          />
          <Select label="Preferred Fit" value={fit} onChange={(e) => setFit(e.target.value)}>
            <option value="regular">Regular (+6cm ease)</option>
            <option value="relaxed">Relaxed (+10cm ease)</option>
            <option value="oversized">Oversized (+14cm ease)</option>
          </Select>
          <Button type="submit" loading={loading} className="w-full">
            Find My Fits
          </Button>
        </form>

        {results !== null ? (
          results.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {results.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No exact measurement matches"
              description="Try switching to Oversized fit or adjusting your cm values."
            />
          )
        ) : null}
      </div>
    </StorefrontShell>
  );
}

