"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error("[Drifty UI Error]:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#FFFDF5] flex items-center justify-center p-6">
      <div className="max-w-md w-full p-8 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] text-center space-y-4">
        <span className="inline-block px-3 py-1 bg-[#FF90C2] border-2 border-[#111111] font-mono text-xs font-bold uppercase">
          Oops — Glitch on the Rack
        </span>
        <h1 className="text-2xl font-black uppercase">Something broke</h1>
        <p className="text-sm text-[#444444]">
          We hit an unexpected snag loading this page. Try refreshing or head back
          home.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 bg-[#D4FF3F] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] font-bold uppercase text-xs rounded-[4px] cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 bg-[#111111] text-[#FFFDF5] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] font-bold uppercase text-xs rounded-[4px]"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}

