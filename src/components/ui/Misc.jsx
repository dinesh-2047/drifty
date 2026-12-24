import Link from "next/link";
import { PackageOpen } from "lucide-react";
import { cn } from "@/utils/helpers";
export { Badge, ConditionBadge } from "@/components/ui/Badge";

export function EmptyState({
  icon: Icon = PackageOpen,
  title = "Nothing here yet",
  description = "Check back soon or explore our latest thrift drops.",
  actionLabel,
  actionHref,
  onAction,
  tone = "cream",
  className,
}) {
  const bgMap = {
    cream: "bg-[#FFFDF5]",
    white: "bg-[#FFFFFF]",
    lime: "bg-[#D4FF3F]",
    lavender: "bg-[#B9A5FF]",
  };
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center p-10 md:p-14 border-[3px] border-dashed border-[#111111] rounded-[6px]",
        bgMap[tone] || bgMap.cream,
        className
      )}
    >
      <div className="flex items-center justify-center w-16 h-16 mb-4 bg-[#D4FF3F] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[4px] -rotate-3">
        <Icon className="w-8 h-8 text-[#111111]" />
      </div>
      <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight mb-2">
        {title}
      </h3>
      <p className="max-w-md text-sm md:text-base text-[#333333] mb-6">
        {description}
      </p>
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 bg-[#111111] text-[#D4FF3F] font-bold uppercase text-sm border-2 border-[#111111] shadow-[4px_4px_0px_#111111] brutal-press rounded-[4px]"
        >
          {actionLabel}
        </Link>
      ) : onAction && actionLabel ? (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 bg-[#111111] text-[#D4FF3F] font-bold uppercase text-sm border-2 border-[#111111] shadow-[4px_4px_0px_#111111] brutal-press rounded-[4px] cursor-pointer"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="border-2 border-[#111111]/15 rounded-[4px] bg-[#FFFFFF] overflow-hidden">
      <div className="aspect-[4/5] bg-[#F3F0E2] animate-pulse border-b border-[#111111]/10" />
      <div className="p-3.5 space-y-2.5">
        <div className="h-3 w-16 rounded-[2px] bg-[#ECE8D9] animate-pulse" />
        <div className="h-4 w-4/5 rounded-[2px] bg-[#E5E0CC] animate-pulse" />
        <div className="flex justify-between items-center pt-1">
          <div className="h-5 w-14 rounded-[2px] bg-[#E5E0CC] animate-pulse" />
          <div className="h-8 w-8 rounded-[4px] bg-[#ECE8D9] animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export function Logo({ className, inverted = false }) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-black tracking-[-0.06em] lowercase select-none leading-none",
        inverted ? "text-[#FFFDF5]" : "text-[#111111]",
        className
      )}
    >
      drifty
      <span
        className={cn(
          "inline-block w-2.5 h-2.5 ml-0.5 mb-0.5 rounded-full border-2",
          inverted
            ? "bg-[#D4FF3F] border-[#FFFDF5]"
            : "bg-[#D4FF3F] border-[#111111]"
        )}
      />
    </span>
  );
}

export function Marquee({
  items = [],
  bg = "#D4FF3F",
  text = "#111111",
  fast = false,
  className,
}) {
  if (!items.length) return null;
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <div
      className={cn(
        "w-full overflow-hidden border-y-[3px] border-[#111111] py-2.5 select-none",
        className
      )}
      style={{ backgroundColor: bg, color: text }}
      aria-hidden="true"
    >
      <div className={fast ? "animate-marquee-fast" : "animate-marquee"}>
        {repeated.map((item, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-6 px-4 font-mono text-xs md:text-sm font-bold uppercase tracking-widest whitespace-nowrap"
          >
            <span>{item}</span>
            <span className="inline-block w-2 h-2 bg-current rotate-45" />
          </span>
        ))}
      </div>
    </div>
  );
}
