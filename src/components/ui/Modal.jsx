"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/utils/helpers";

export function Modal({
  open,
  onClose,
  title,
  children,
  className,
  size = "md",
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const sizeMap = {
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
    xl: "max-w-5xl",
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/60"
      role="dialog"
      aria-modal="true"
      aria-label={title || "Dialog"}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className={cn(
          "relative w-full max-h-[90vh] overflow-y-auto bg-[#FFFDF5] border-[3px] border-[#111111] shadow-[8px_8px_0px_#111111] rounded-[6px]",
          sizeMap[size] || sizeMap.md,
          className
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 py-3.5 bg-[#D4FF3F] border-b-[3px] border-[#111111]">
          <h2 className="text-lg font-black uppercase tracking-tight text-[#111111]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex items-center justify-center w-9 h-9 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] shadow-[2px_2px_0px_#111111] brutal-press cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export default Modal;

