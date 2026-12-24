import Link from "next/link";
import { CheckCircle2, Package, ArrowRight } from "lucide-react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { safeConnect } from "@/lib/queries/storefront";
import { Order } from "@/models";
import { formatINR } from "@/utils/currency";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({ params }) {
  const { id } = await params;
  const connected = await safeConnect();
  const order = connected
    ? await Order.findOne({ orderNumber: id.toUpperCase() }).lean()
    : null;

  return (
    <StorefrontShell>
      <div className="max-w-2xl mx-auto px-4 py-14 md:py-20">
        <div className="p-8 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[8px_8px_0px_#111111] rounded-[6px] text-center space-y-5">
          <div className="w-16 h-16 mx-auto flex items-center justify-center bg-[#D4FF3F] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[4px] -rotate-3">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight">
            {order?.status === "pending_payment"
              ? "Order Reserved!"
              : "Nice Snag. Order Confirmed!"}
          </h1>

          <p className="font-mono text-sm font-bold bg-[#FFFDF5] inline-block px-4 py-2 border-2 border-[#111111]">
            ORDER ID: {order?.orderNumber || id}
          </p>

          <p className="text-sm text-[#444444] max-w-md mx-auto">
            {order?.status === "pending_payment"
              ? "Your thrift items are temporarily held. Complete payment to lock them in permanently."
              : "Your one-of-one piece(s) are locked in. We'll email your tracking code as soon as it ships."}
          </p>

          {order ? (
            <div className="text-left p-4 bg-[#FFFDF5] border-2 border-[#111111] rounded-[4px] space-y-2">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between text-sm border-b border-dashed border-[#111111] pb-2 last:border-0">
                  <span className="font-bold">
                    {item.name} ({item.labelSize}) × {item.quantity}
                  </span>
                  <span className="font-mono font-bold">
                    {formatINR(item.lineTotalPaise)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between font-black pt-2 border-t-2 border-[#111111]">
                <span>TOTAL ({order.paymentMethod?.toUpperCase()})</span>
                <span className="font-mono">{formatINR(order.pricing?.totalPaise || 0)}</span>
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap justify-center gap-3 pt-3">
            <Link
              href={`/track-order?order=${encodeURIComponent(id)}`}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#111111] text-[#D4FF3F] font-bold uppercase text-sm border-2 border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[4px]"
            >
              <Package className="w-4 h-4" /> Track Order
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#D4FF3F] text-[#111111] font-bold uppercase text-sm border-2 border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[4px]"
            >
              Keep Thrifting <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}

