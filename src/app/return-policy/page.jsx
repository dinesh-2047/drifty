import StorefrontShell from "@/components/storefront/StorefrontShell";

export const metadata = { title: "Return Policy" };

export default function ReturnPolicyPage() {
  return (
    <StorefrontShell>
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-5">
        <h1 className="text-4xl font-black uppercase border-b-[3px] border-[#111111] pb-3">Return &amp; Refund Policy</h1>
        <div className="p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] space-y-3 text-sm leading-relaxed">
          <p><strong>Return Window:</strong> Eligible products may be requested for return within 7 days of delivery.</p>
          <p><strong>Inspection First:</strong> Returned garments are never automatically restocked until our team completes a quality inspection.</p>
          <p><strong>Refund Options:</strong> Choose original payment method refund (5–7 business days) or instant Drifty Store Credit.</p>
          <p><strong>Non-Returnable Items:</strong> Mystery boxes and clearly marked final-sale archive drops are ineligible unless damaged in transit.</p>
        </div>
      </div>
    </StorefrontShell>
  );
}

