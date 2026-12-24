import StorefrontShell from "@/components/storefront/StorefrontShell";
import { CONDITION_GRADES } from "@/constants";

export const metadata = { title: "Condition Guide" };

export default function ConditionGuidePage() {
  return (
    <StorefrontShell>
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div className="p-6 bg-[#D4FF3F] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px]">
          <h1 className="text-3xl md:text-5xl font-black uppercase">Condition Guide</h1>
          <p className="text-sm font-medium mt-2">
            Every Drifty piece is inspected under bright studio light. No surprises — visible flaws are always photographed clearly.
          </p>
        </div>
        <div className="space-y-4">
          {CONDITION_GRADES.map((g) => (
            <div
              key={g.value}
              className="p-5 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <span
                className="px-4 py-2 font-mono text-xs font-bold uppercase border-2 border-[#111111] rounded-[4px] shrink-0 text-center min-w-[160px]"
                style={{ backgroundColor: g.color }}
              >
                {g.label} · {g.short}
              </span>
              <p className="text-sm text-[#222222] leading-relaxed">{g.description}</p>
            </div>
          ))}
        </div>
      </div>
    </StorefrontShell>
  );
}

