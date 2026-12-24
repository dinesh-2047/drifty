import StorefrontShell from "@/components/storefront/StorefrontShell";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return (
    <StorefrontShell>
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-5">
        <h1 className="text-4xl font-black uppercase border-b-[3px] border-[#111111] pb-3">Privacy Policy</h1>
        <div className="p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] space-y-3 text-sm leading-relaxed">
          <p>We collect only the information needed to fulfill your orders, personalize Fit Finder, and send alerts you opt into.</p>
          <p>We never store card numbers or CVVs. All online payments are processed directly by Razorpay.</p>
          <p>You can unsubscribe from promotional emails anytime or request account deletion from your account dashboard.</p>
        </div>
      </div>
    </StorefrontShell>
  );
}

