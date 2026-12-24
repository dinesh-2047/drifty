"use client";

import { useState, useEffect } from "react";
import { Upload, CheckCircle2 } from "lucide-react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { CONDITION_GRADES } from "@/constants";
import { toast } from "sonner";

export default function SellToDriftyPage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    sellerName: "",
    sellerEmail: "",
    sellerPhone: "",
    itemTitle: "",
    brand: "",
    category: "",
    size: "L",
    condition: "excellent",
    expectedPriceRupees: 800,
    description: "",
    imageUrl: "",
  });

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((j) => {
        const list = j?.data || [];
        setCategories(list);
        if (list[0]?.name) {
          setForm((prev) => ({ ...prev, category: prev.category || list[0].name }));
        }
      })
      .catch(() => {});
  }, []);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/sell-to-drifty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          images: form.imageUrl ? [{ url: form.imageUrl }] : [],
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not submit item");
      setSubmitted(json.data);
      toast.success("Submission received! Our curators will review it.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <StorefrontShell>
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
        <div className="p-6 md:p-8 bg-[#FF7849] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px]">
          <span className="inline-block mb-2 px-2.5 py-0.5 bg-[#111111] text-[#D4FF3F] font-mono text-xs font-bold uppercase">
            Curated Sourcing
          </span>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
            Sell to Drifty
          </h1>
          <p className="mt-2 text-sm md:text-base font-medium">
            Got clean vintage, streetwear, or branded pieces sitting in your closet?
            Submit them here and we&apos;ll send a buyout offer. (This is direct sourcing,
            not a public peer-to-peer marketplace.)
          </p>
        </div>

        {submitted ? (
          <div className="p-8 bg-[#D4FF3F] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 mx-auto" />
            <h2 className="text-2xl font-black uppercase">Submission Received!</h2>
            <p className="font-mono text-sm font-bold">REF: {submitted.submissionNumber}</p>
            <p className="text-sm">We&apos;ll email you at {submitted.sellerEmail} after our curation team reviews your piece.</p>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            className="p-6 md:p-8 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input label="Your Name" required value={form.sellerName} onChange={(e) => setForm({ ...form, sellerName: e.target.value })} />
              <Input label="Email" type="email" required value={form.sellerEmail} onChange={(e) => setForm({ ...form, sellerEmail: e.target.value })} />
              <Input label="Phone" required value={form.sellerPhone} onChange={(e) => setForm({ ...form, sellerPhone: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Item Title" required placeholder="e.g. Vintage Nike Windbreaker" value={form.itemTitle} onChange={(e) => setForm({ ...form, itemTitle: e.target.value })} />
              <Input label="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {categories.length > 0 ? (
                <Select label="Category" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {categories.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
                </Select>
              ) : (
                <Input label="Category" required placeholder="e.g. Jackets, Tees" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              )}
              <Input label="Size" required value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} />
              <Select label="Condition" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
                {CONDITION_GRADES.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
              </Select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Expected Price (₹)" type="number" required value={form.expectedPriceRupees} onChange={(e) => setForm({ ...form, expectedPriceRupees: Number(e.target.value) })} />
              <Input label="Photo URL (Optional)" type="url" placeholder="https://..." value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
            </div>
            <Textarea label="Condition Notes & Flaws" required placeholder="Be honest about any stains, fades, or repairs..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <Button type="submit" loading={loading} size="lg" className="w-full">
              <Upload className="w-4 h-4" /> Submit for Review
            </Button>
          </form>
        )}
      </div>
    </StorefrontShell>
  );
}

