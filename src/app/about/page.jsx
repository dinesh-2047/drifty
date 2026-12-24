import StorefrontShell from "@/components/storefront/StorefrontShell";

export const metadata = { title: "About Drifty" };

export default function AboutPage() {
  return (
    <StorefrontShell>
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <div className="p-8 bg-[#D4FF3F] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px]">
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight">Thrift Different.</h1>
          <p className="mt-3 text-base md:text-lg font-medium max-w-2xl">
            Drifty started with one belief: great style shouldn&apos;t cost luxury prices or require brand-new fast fashion runs.
          </p>
        </div>
        <div className="p-6 md:p-8 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] space-y-4 text-base leading-relaxed text-[#222222]">
          <p>
            Every piece on <strong>drifty</strong> is sourced one at a time, thoroughly washed, inspected under studio light, flat-lay measured in centimeters and inches, and photographed honestly — including close-ups of any visible flaw.
          </p>
          <p>
            Because almost everything we carry is one-of-one, our checkout uses real atomic inventory holds so two shoppers never accidentally buy the same piece. When it sells out, it moves to The Drifty Archive so it remains part of our story.
          </p>
        </div>
      </div>
    </StorefrontShell>
  );
}

