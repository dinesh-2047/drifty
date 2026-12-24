import { Logo } from "@/components/ui/Misc";

export default function Loading() {
  return (
    <div
      className="min-h-screen bg-[#FFFDF5] flex flex-col"
      role="status"
      aria-label="Loading Drifty"
    >
      {/* Matching Navbar Shell */}
      <div className="border-b-[3px] border-[#111111] bg-[#FFFDF5]">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <Logo className="text-3xl md:text-[34px]" />

          <div className="hidden lg:flex items-center gap-3">
            {["w-12", "w-10", "w-14", "w-12", "w-20", "w-14", "w-20"].map((w, i) => (
              <div
                key={i}
                className={`h-6 ${w} rounded-[4px] bg-[#ECE8D9] animate-pulse`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="w-11 h-11 rounded-[4px] bg-[#ECE8D9] animate-pulse" />
            <div className="w-11 h-11 rounded-[4px] bg-[#ECE8D9] animate-pulse" />
            <div className="w-11 h-11 rounded-[4px] bg-[#D4FF3F]/60 animate-pulse" />
            <div className="hidden sm:block w-20 h-11 rounded-[4px] bg-[#ECE8D9] animate-pulse" />
          </div>
        </div>
      </div>

      {/* Matching Split Fashion Hero */}
      <div className="bg-[#FFFFFF] border-b-2 border-[#111111]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[480px] lg:min-h-[560px]">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 flex flex-col justify-center px-6 md:px-10 lg:px-14 py-12 lg:py-16 space-y-6 bg-[#FFFDF5]">
            <div className="h-3.5 w-40 rounded-[2px] bg-[#ECE8D9] animate-pulse" />
            <div className="space-y-3">
              <div className="h-12 md:h-14 w-4/5 rounded-[2px] bg-[#E5E0CC] animate-pulse" />
              <div className="h-12 md:h-14 w-3/5 rounded-[2px] bg-[#E5E0CC] animate-pulse" />
            </div>
            <div className="space-y-2 max-w-md">
              <div className="h-4 w-full rounded-[2px] bg-[#ECE8D9] animate-pulse" />
              <div className="h-4 w-5/6 rounded-[2px] bg-[#ECE8D9] animate-pulse" />
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <div className="h-12 w-36 rounded-[2px] bg-[#111111]/85 animate-pulse" />
              <div className="h-12 w-36 rounded-[2px] border-2 border-[#111111]/25 bg-[#FFFFFF] animate-pulse" />
            </div>
            <div className="pt-4 border-t border-[#E0DCCB] flex flex-wrap gap-5">
              {["w-12", "w-10", "w-12", "w-14", "w-20"].map((w, i) => (
                <div key={i} className={`h-3 ${w} bg-[#ECE8D9] animate-pulse`} />
              ))}
            </div>
          </div>

          {/* Right 2x2 Department Tile Skeleton */}
          <div className="lg:col-span-6 grid grid-cols-2 grid-rows-2 min-h-[320px] lg:min-h-full border-t-2 lg:border-t-0 lg:border-l-2 border-[#111111]">
            {[
              { bg: "#F5F1E6", border: "border-r border-b border-[#111111]/15" },
              { bg: "#EAE6DA", border: "border-b border-[#111111]/15" },
              { bg: "#111111", border: "border-r border-[#111111]/15", dark: true },
              { bg: "#D4FF3F", border: "" },
            ].map((tile, i) => (
              <div
                key={i}
                className={`p-6 md:p-8 flex flex-col justify-between ${tile.border}`}
                style={{ backgroundColor: tile.bg }}
              >
                <div
                  className={`h-2.5 w-24 rounded-[2px] animate-pulse ${
                    tile.dark ? "bg-[#FFFFFF]/20" : "bg-[#111111]/10"
                  }`}
                />
                <div
                  className={`mx-auto w-24 h-24 rounded-full animate-pulse ${
                    tile.dark ? "bg-[#D4FF3F]/15" : "bg-[#111111]/[0.06]"
                  }`}
                />
                <div className="space-y-2">
                  <div
                    className={`h-7 w-28 rounded-[2px] animate-pulse ${
                      tile.dark ? "bg-[#FFFFFF]/20" : "bg-[#111111]/12"
                    }`}
                  />
                  <div
                    className={`h-3 w-36 rounded-[2px] animate-pulse ${
                      tile.dark ? "bg-[#FFFFFF]/15" : "bg-[#111111]/10"
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Matching Value Strip */}
      <div className="bg-[#111111] border-b-2 border-[#111111]">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-3.5 flex items-center justify-between gap-4">
          {["w-36", "w-44", "w-40", "w-40"].map((w, i) => (
            <div
              key={i}
              className={`h-3 ${w} rounded-[2px] bg-[#FFFFFF]/15 animate-pulse ${
                i > 1 ? "hidden md:block" : ""
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
