import { cn } from "@/utils/helpers";

export function Card({
  children,
  className,
  hover = false,
  tone = "white",
  ...props
}) {
  const bgMap = {
    white: "bg-[#FFFFFF]",
    cream: "bg-[#FFFDF5]",
    lime: "bg-[#D4FF3F]",
    lavender: "bg-[#B9A5FF]",
    orange: "bg-[#FF7849]",
    pink: "bg-[#FF90C2]",
    sky: "bg-[#A6DDFF]",
    black: "bg-[#111111] text-[#FFFDF5]",
  };
  return (
    <div
      className={cn(
        "border-[3px] border-[#111111] rounded-[6px] shadow-[4px_4px_0px_#111111]",
        bgMap[tone] || bgMap.white,
        hover && "brutal-card-hover",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;

