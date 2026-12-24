import { ProductCardSkeleton } from "@/components/ui/Misc";

export default function ShopLoading() {
  return (
    <div className="min-h-screen bg-[#FFFDF5]">
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-10 space-y-6">
        <div className="h-28 w-full rounded-[4px] bg-[#ECE8D9] border-2 border-[#111111]/20 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="hidden lg:block lg:col-span-3 h-96 rounded-[4px] bg-[#FFFFFF] border-2 border-[#111111]/15 animate-pulse" />
          <div className="lg:col-span-9 grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

