import Link from "next/link";
import StorefrontShell from "@/components/storefront/StorefrontShell";

export default function NotFound() {
  return (
    <StorefrontShell>
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="inline-block px-6 py-3 bg-[#FF7849] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] -rotate-2">
          <span className="font-mono text-5xl md:text-7xl font-bold">404</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
          Once Gone, Gone.
        </h1>
        <p className="text-base text-[#333333] max-w-md mx-auto">
          Either this page moved, or that 1-of-1 find already got scooped. Let&apos;s
          get you back to the racks.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/shop"
            className="px-6 py-3 bg-[#111111] text-[#D4FF3F] font-bold uppercase text-sm border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[4px] brutal-press"
          >
            Browse All Thrift
          </Link>
          <Link
            href="/archive"
            className="px-6 py-3 bg-[#FFFFFF] text-[#111111] font-bold uppercase text-sm border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[4px] brutal-press"
          >
            View The Archive
          </Link>
        </div>
      </div>
    </StorefrontShell>
  );
}

