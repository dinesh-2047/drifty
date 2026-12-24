"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronDown, ArrowRight, Sparkles, Clock } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/utils/helpers";

export function DropCountdown({ releaseAt }) {
  const [left, setLeft] = useState(null);

  useEffect(() => {
    const target = new Date(releaseAt).getTime();
    const update = () => {
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setLeft({ diff, days, hours, mins, secs });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [releaseAt]);

  if (!left) return null;
  if (left.diff === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#D4FF3F] text-[#111111] font-mono text-xs font-bold uppercase border-2 border-[#111111]">
        <Sparkles className="w-3.5 h-3.5" /> DROP IS LIVE
      </span>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span className="px-2 py-0.5 bg-[#111111] text-[#D4FF3F] rounded-[2px]">
        {String(left.days).padStart(2, "0")}D
      </span>
      <span className="px-2 py-0.5 bg-[#111111] text-[#D4FF3F] rounded-[2px]">
        {String(left.hours).padStart(2, "0")}H
      </span>
      <span className="px-2 py-0.5 bg-[#111111] text-[#D4FF3F] rounded-[2px]">
        {String(left.mins).padStart(2, "0")}M
      </span>
      <span className="px-2 py-0.5 bg-[#111111] text-[#D4FF3F] rounded-[2px]">
        {String(left.secs).padStart(2, "0")}S
      </span>
    </div>
  );
}

export function FaqAccordion({ faqs = [] }) {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="space-y-3">
      {faqs.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={idx}
            className="bg-[#FFFFFF] border-[3px] border-[#111111] rounded-[6px] shadow-[4px_4px_0px_#111111] overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? -1 : idx)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-bold text-base md:text-lg hover:bg-[#FFFDF5] cursor-pointer"
            >
              <span>{item.question}</span>
              <span
                className={cn(
                  "shrink-0 w-8 h-8 flex items-center justify-center border-2 border-[#111111] rounded-[4px] transition-transform",
                  isOpen ? "bg-[#D4FF3F] rotate-180" : "bg-[#FFFFFF]"
                )}
              >
                <ChevronDown className="w-4 h-4" />
              </span>
            </button>
            {isOpen ? (
              <div className="px-5 pb-5 pt-1 text-sm md:text-base text-[#333333] border-t-2 border-dashed border-[#111111] leading-relaxed">
                {item.answer}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function NewsletterBanner() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "homepage_banner" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Subscription failed");
      toast.success("You're on the drop list! Check your inbox before Sundays.");
      setEmail("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#D4FF3F] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7 space-y-2">
        <span className="inline-block px-2.5 py-0.5 bg-[#111111] text-[#D4FF3F] font-mono text-xs font-bold uppercase">
          Early Access Club
        </span>
        <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight leading-none">
          Never miss a Sunday drop.
        </h2>
        <p className="text-sm md:text-base font-medium text-[#111111]/85 max-w-xl">
          One-of-one pieces sell out fast. Join the list for real drop reminders,
          steals under ₹499, and 10% off your first order.
        </p>
      </div>
      <form
        onSubmit={onSubmit}
        className="lg:col-span-5 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          aria-label="Email address for drop alerts"
          className="flex-1 min-h-[50px] px-4 bg-[#FFFFFF] border-[3px] border-[#111111] rounded-[4px] font-medium text-sm focus:outline-none focus:shadow-[3px_3px_0px_#111111]"
        />
        <button
          type="submit"
          disabled={loading}
          className="min-h-[50px] px-6 bg-[#111111] text-[#D4FF3F] font-bold uppercase text-sm border-[3px] border-[#111111] shadow-[4px_4px_0px_#FFFFFF] rounded-[4px] brutal-press flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          {loading ? "Joining..." : "Join Drop List"}
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  href,
  linkLabel = "View All",
  accent = "#D4FF3F",
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
      <div>
        {eyebrow ? (
          <span
            className="inline-block mb-2 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider border-2 border-[#111111] rounded-[3px]"
            style={{ backgroundColor: accent }}
          >
            {eyebrow}
          </span>
        ) : null}
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-black uppercase tracking-tight leading-[0.98]">
          {title}
        </h2>
      </div>
      {href ? (
        <Link
          href={href}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 bg-[#FFFFFF] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] rounded-[4px] font-mono text-xs font-bold uppercase brutal-press hover:bg-[#D4FF3F]"
        >
          {linkLabel} <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      ) : null}
    </div>
  );
}

