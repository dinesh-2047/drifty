"use client";

import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/utils/helpers";

const VARIANTS = {
  lime: "bg-[#D4FF3F] text-[#111111] hover:bg-[#c5f02f]",
  black: "bg-[#111111] text-[#FFFDF5] hover:bg-[#242424]",
  white: "bg-[#FFFFFF] text-[#111111] hover:bg-[#F3F0E2]",
  lavender: "bg-[#B9A5FF] text-[#111111] hover:bg-[#a992ff]",
  orange: "bg-[#FF7849] text-[#111111] hover:bg-[#ff6530]",
  pink: "bg-[#FF90C2] text-[#111111] hover:bg-[#ff7ab6]",
  sky: "bg-[#A6DDFF] text-[#111111] hover:bg-[#8ed3ff]",
  danger: "bg-[#FF4747] text-[#FFFFFF] hover:bg-[#eb3333]",
  ghost:
    "bg-transparent text-[#111111] border-transparent shadow-none hover:bg-[#F3F0E2]",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs min-h-[36px] border-2 shadow-[2px_2px_0px_#111111]",
  md: "px-5 py-2.5 text-sm min-h-[44px] border-2 shadow-[4px_4px_0px_#111111]",
  lg: "px-7 py-3.5 text-base min-h-[50px] border-[3px] shadow-[5px_5px_0px_#111111]",
  icon: "p-2.5 min-h-[44px] min-w-[44px] border-2 shadow-[3px_3px_0px_#111111]",
};

export const Button = forwardRef(function Button(
  {
    className,
    variant = "lime",
    size = "md",
    loading = false,
    disabled = false,
    type = "button",
    children,
    ...props
  },
  ref
) {
  const isGhost = variant === "ghost";
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-bold uppercase tracking-wide rounded-[4px] border-[#111111] cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed",
        !isGhost && "brutal-press",
        VARIANTS[variant] || VARIANTS.lime,
        SIZES[size] || SIZES.md,
        isGhost && "border-0 shadow-none",
        className
      )}
      {...props}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : null}
      {children}
    </button>
  );
});

export default Button;

