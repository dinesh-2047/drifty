import { ProductCardSkeleton } from "@/components/ui/Misc";

export default function Loading() {
  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-12 space-y-8">
      <div className="h-12 w-64 bg-[#E5E0CC] border-2 border-[#111111] animate-pulse" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

