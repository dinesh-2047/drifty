"use client";

import { forwardRef, useId } from "react";
import { cn } from "@/utils/helpers";

export const Input = forwardRef(function Input(
  { label, error, helper, className, wrapperClassName, id, required, ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  return (
    <div className={cn("flex flex-col gap-1.5", wrapperClassName)}>
      {label ? (
        <label
          htmlFor={inputId}
          className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]"
        >
          {label}
          {required ? <span className="text-[#FF4747] ml-1">*</span> : null}
        </label>
      ) : null}
      <input
        ref={ref}
        id={inputId}
        required={required}
        aria-invalid={Boolean(error)}
        className={cn(
          "w-full min-h-[44px] px-3.5 py-2.5 bg-[#FFFFFF] text-[#111111] text-sm font-medium border-2 border-[#111111] rounded-[4px] placeholder:text-[#777777] focus:outline-none focus:shadow-[3px_3px_0px_#111111] focus:bg-[#FFFDF5] transition-shadow disabled:opacity-50",
          error && "border-[#FF4747] bg-[#FFF5F5]",
          className
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs font-bold text-[#C62828]" role="alert">
          {error}
        </p>
      ) : helper ? (
        <p className="text-xs text-[#555555]">{helper}</p>
      ) : null}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea(
  { label, error, helper, className, wrapperClassName, id, required, rows = 4, ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  return (
    <div className={cn("flex flex-col gap-1.5", wrapperClassName)}>
      {label ? (
        <label
          htmlFor={inputId}
          className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]"
        >
          {label}
          {required ? <span className="text-[#FF4747] ml-1">*</span> : null}
        </label>
      ) : null}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        className={cn(
          "w-full px-3.5 py-2.5 bg-[#FFFFFF] text-[#111111] text-sm font-medium border-2 border-[#111111] rounded-[4px] placeholder:text-[#777777] focus:outline-none focus:shadow-[3px_3px_0px_#111111] focus:bg-[#FFFDF5] transition-shadow",
          error && "border-[#FF4747]",
          className
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs font-bold text-[#C62828]" role="alert">
          {error}
        </p>
      ) : helper ? (
        <p className="text-xs text-[#555555]">{helper}</p>
      ) : null}
    </div>
  );
});

export const Select = forwardRef(function Select(
  { label, error, children, className, wrapperClassName, id, required, ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  return (
    <div className={cn("flex flex-col gap-1.5", wrapperClassName)}>
      {label ? (
        <label
          htmlFor={inputId}
          className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]"
        >
          {label}
          {required ? <span className="text-[#FF4747] ml-1">*</span> : null}
        </label>
      ) : null}
      <select
        ref={ref}
        id={inputId}
        required={required}
        className={cn(
          "w-full min-h-[44px] px-3 py-2.5 bg-[#FFFFFF] text-[#111111] text-sm font-medium border-2 border-[#111111] rounded-[4px] focus:outline-none focus:shadow-[3px_3px_0px_#111111] cursor-pointer",
          error && "border-[#FF4747]",
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p className="text-xs font-bold text-[#C62828]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
});

