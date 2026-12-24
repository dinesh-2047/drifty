"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Package, Truck, CheckCircle2 } from "lucide-react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ORDER_STATUS_META } from "@/constants";
import { formatINR } from "@/utils/currency";
import { toast } from "sonner";

function TrackOrderInner() {
  const sp = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(sp.get("order") || "");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const lookup = async (ordNo) => {
    const target = (ordNo ?? orderNumber).trim();
    if (!target) return;
    setLoading(true);
    try {
      const url = `/api/orders/lookup?orderNumber=${encodeURIComponent(target)}${
        email ? `&email=${encodeURIComponent(email)}` : ""
      }`;
      const res = await fetch(url);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Order not found");
      setResult(json.data);
    } catch (err) {
      setResult(null);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sp.get("order")) lookup(sp.get("order"));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
      <div className="p-6 bg-[#A6DDFF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px]">
        <h1 className="text-3xl md:text-4xl font-black uppercase">Track Your Order</h1>
        <p className="text-sm font-medium mt-1">
          Enter your Drifty order ID (e.g. DRF-2026-000001) to view live timeline updates.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup();
        }}
        className="p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
      >
        <Input
          label="Order Number"
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
          placeholder="DRF-2026-000001"
        />
        <Input
          label="Email (Optional)"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
        <Button type="submit" loading={loading} className="w-full">
          <Search className="w-4 h-4" /> Track
        </Button>
      </form>

      {result?.order ? (
        <div className="p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#111111] pb-4">
            <div>
              <p className="font-mono text-xs text-[#666666]">ORDER</p>
              <h2 className="font-mono text-2xl font-bold">{result.order.orderNumber}</h2>
            </div>
            <Badge
              style={{
                backgroundColor: ORDER_STATUS_META[result.order.status]?.color || "#D4FF3F",
              }}
            >
              {ORDER_STATUS_META[result.order.status]?.label || result.order.status}
            </Badge>
          </div>

          {result.order.trackingNumber ? (
            <div className="p-4 bg-[#D4FF3F] border-2 border-[#111111] rounded-[4px] flex items-center gap-3">
              <Truck className="w-6 h-6 shrink-0" />
              <div className="font-mono text-xs">
                <p className="font-bold uppercase">{result.order.courierName || "Courier"}</p>
                <p>AWB: {result.order.trackingNumber}</p>
              </div>
            </div>
          ) : null}

          <div className="space-y-3">
            <h3 className="font-black uppercase text-sm">Timeline</h3>
            <div className="border-l-[3px] border-[#111111] pl-5 space-y-4">
              {(result.events || []).map((ev, idx) => (
                <div key={idx} className="relative">
                  <span className="absolute -left-[29px] top-0.5 w-4 h-4 rounded-full bg-[#D4FF3F] border-2 border-[#111111]" />
                  <p className="font-bold text-sm">{ev.title}</p>
                  {ev.description ? <p className="text-xs text-[#444444]">{ev.description}</p> : null}
                  <p className="font-mono text-[10px] text-[#666666]">
                    {new Date(ev.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t-2 border-dashed border-[#111111] flex justify-between font-mono text-sm font-bold">
            <span>Total ({result.order.paymentMethod?.toUpperCase()})</span>
            <span>{formatINR(result.order.pricing?.totalPaise || 0)}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <StorefrontShell>
      <Suspense fallback={null}>
        <TrackOrderInner />
      </Suspense>
    </StorefrontShell>
  );
}

