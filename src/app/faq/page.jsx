import StorefrontShell from "@/components/storefront/StorefrontShell";
import { FaqAccordion } from "@/components/storefront/HomeSections";
import { DEFAULT_HOMEPAGE } from "@/lib/queries/storefront";

export const metadata = { title: "FAQ" };

export default function FaqPage() {
  return (
    <StorefrontShell>
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div className="p-6 bg-[#A6DDFF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px]">
          <h1 className="text-3xl md:text-5xl font-black uppercase">FAQs</h1>
          <p className="text-sm font-medium mt-1">Everything about sizing, drops, payments, shipping, and returns.</p>
        </div>
        <FaqAccordion faqs={DEFAULT_HOMEPAGE.faqs} />
      </div>
    </StorefrontShell>
  );
}

