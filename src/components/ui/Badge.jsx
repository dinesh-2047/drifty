import { cn } from "@/utils/helpers";
import { CONDITION_GRADES } from "@/constants";

const TONES = {
  lime: "bg-[#D4FF3F] text-[#111111]",
  lavender: "bg-[#B9A5FF] text-[#111111]",
  orange: "bg-[#FF7849] text-[#111111]",
  pink: "bg-[#FF90C2] text-[#111111]",
  sky: "bg-[#A6DDFF] text-[#111111]",
  black: "bg-[#111111] text-[#FFFDF5]",
  white: "bg-[#FFFFFF] text-[#111111]",
  cream: "bg-[#FFFDF5] text-[#111111]",
};

export function Badge({
  children,
  tone = "lime",
  className,
  style,
  shadow = false,
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider border-2 border-[#111111] rounded-[3px] whitespace-nowrap",
        TONES[tone] || TONES.lime,
        shadow && "shadow-[2px_2px_0px_#111111]",
        className
      )}
      style={style}
    >
      {children}
    </span>
  );
}

export function ConditionBadge({ condition, className, showScore = false }) {
  const meta =
    CONDITION_GRADES.find((g) => g.value === condition) || {
      label: condition || "Pre-owned",
      short: "PRE",
      color: "#FFFDF5",
    };

  return (
    <Badge
      className={className}
      style={{ backgroundColor: meta.color, color: "#111111" }}
    >
      {meta.label}
      {showScore ? ` · ${meta.short}` : ""}
    </Badge>
  );
}

export default Badge;

