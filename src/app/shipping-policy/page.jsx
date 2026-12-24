import StorefrontShell from "@/components/storefront/StorefrontShell";

export const metadata = { title: "Shipping Policy" };

export default function ShippingPolicyPage() {
  return (
    <StorefrontShell>
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-5">
        <h1 className="text-4xl font-black uppercase border-b-[3px] border-[#111111] pb-3">Shipping Policy</h1>
        <div className="p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] space-y-3 text-sm leading-relaxed">
          <p><strong>Dispatch:</strong> Orders are packed and dispatched within 24–48 business hours.</p>
          <p><strong>Delivery Time:</strong> Metro cities typically receive orders in 3–5 business days; other Indian pincodes in 5–7 business days.</p>
          <p><strong>Shipping Rates:</strong> Flat ₹79 shipping across India. Free shipping on orders above ₹999.</p>
          <p><strong>Cash on Delivery:</strong> Available on eligible orders up to ₹5,000 with a ₹49 COD handling fee.</p>
        </div>
      </div>
    </StorefrontShell>
  );
}

