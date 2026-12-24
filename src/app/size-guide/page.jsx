import StorefrontShell from "@/components/storefront/StorefrontShell";

export const metadata = { title: "Size Guide" };

export default function SizeGuidePage() {
  const rows = [
    ["XS", "86–91 cm / 34–36\"", "66 cm / 26\"", "68–73 cm / 27–29\""],
    ["S", "92–97 cm / 36–38\"", "69 cm / 27\"", "74–79 cm / 29–31\""],
    ["M", "98–104 cm / 38.5–41\"", "71 cm / 28\"", "80–84 cm / 31.5–33\""],
    ["L", "105–112 cm / 41.5–44\"", "74 cm / 29\"", "85–90 cm / 33.5–35.5\""],
    ["XL", "113–120 cm / 44.5–47\"", "76 cm / 30\"", "91–97 cm / 36–38\""],
  ];
  return (
    <StorefrontShell>
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <div className="p-6 bg-[#A6DDFF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px]">
          <h1 className="text-3xl md:text-5xl font-black uppercase">Size Guide</h1>
          <p className="text-sm font-medium mt-1">
            Always prioritize the actual flat-lay measurements listed on each product page over the vintage label tag.
          </p>
        </div>
        <div className="bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] overflow-x-auto">
          <table className="w-full text-sm text-left font-mono">
            <thead className="bg-[#D4FF3F] border-b-2 border-[#111111] uppercase text-xs">
              <tr>
                <th className="p-3">Approx Size</th>
                <th className="p-3">Chest (Garment)</th>
                <th className="p-3">Length</th>
                <th className="p-3">Waist</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]} className="border-b border-[#E5E0CC]">
                  {r.map((c, i) => (
                    <td key={i} className={`p-3 ${i === 0 ? "font-bold" : ""}`}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </StorefrontShell>
  );
}

