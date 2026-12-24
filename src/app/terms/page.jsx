import StorefrontShell from "@/components/storefront/StorefrontShell";

export const metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <StorefrontShell>
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-5">
        <h1 className="text-4xl font-black uppercase border-b-[3px] border-[#111111] pb-3">Terms &amp; Conditions</h1>
        <div className="p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] space-y-3 text-sm leading-relaxed">
          <p>All Drifty prices are listed in Indian Rupees (INR). Prices and availability are revalidated on the server during checkout.</p>
          <p>Pre-owned garments may carry minor signs of age consistent with their published condition grade and defect close-up photos.</p>
          <p>Checkout reservations expire automatically if payment is not completed within the stated hold window.</p>
        </div>
      </div>
    </StorefrontShell>
  );
}

