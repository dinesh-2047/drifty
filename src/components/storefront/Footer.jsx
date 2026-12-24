"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowRight } from "lucide-react";
import { Logo } from "@/components/ui/Misc";
import { toast } from "sonner";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "footer" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not subscribe");
      toast.success("Welcome to the drop list! You'll get early alerts.");
      setEmail("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#111111] text-[#FFFDF5] border-t-[3px] border-[#111111]">
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Logo inverted className="text-4xl" />
            <p className="font-mono text-xs uppercase tracking-widest text-[#D4FF3F]">
              Thrift Different. Once Gone, Gone.
            </p>
            <p className="text-sm text-[#CCCCCC] max-w-sm leading-relaxed">
              Independent Gen Z thrift store curating one-of-one vintage, Y2K,
              and streetwear pieces across India. Wear more, waste less.
            </p>
            <form onSubmit={handleSubscribe} className="pt-2 flex gap-2 max-w-sm">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                aria-label="Email for newsletter"
                className="flex-1 min-h-[44px] px-3 bg-[#FFFDF5] text-[#111111] text-sm font-medium border-2 border-[#D4FF3F] rounded-[4px] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe"
                className="px-4 min-h-[44px] bg-[#D4FF3F] text-[#111111] font-bold uppercase text-xs border-2 border-[#D4FF3F] rounded-[4px] hover:bg-[#c5f02f] cursor-pointer flex items-center gap-1"
              >
                Join <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Drifty on Instagram"
                className="w-10 h-10 flex items-center justify-center bg-[#222222] border-2 border-[#FFFDF5] rounded-[4px] hover:bg-[#D4FF3F] hover:text-[#111111] transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <Link
                href="/contact"
                aria-label="Contact Drifty"
                className="w-10 h-10 flex items-center justify-center bg-[#222222] border-2 border-[#FFFDF5] rounded-[4px] hover:bg-[#D4FF3F] hover:text-[#111111] transition-colors"
              >
                <Mail className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#D4FF3F]">
              Shop
            </h3>
            <ul className="space-y-2 text-sm text-[#DDDDDD]">
              <li><Link href="/shop" className="hover:text-[#D4FF3F]">All Thrift</Link></li>
              <li><Link href="/new-arrivals" className="hover:text-[#D4FF3F]">New Arrivals</Link></li>
              <li><Link href="/drops" className="hover:text-[#D4FF3F]">Drifty Drops</Link></li>
              <li><Link href="/vintage" className="hover:text-[#D4FF3F]">Vintage</Link></li>
              <li><Link href="/men" className="hover:text-[#D4FF3F]">Men</Link></li>
              <li><Link href="/women" className="hover:text-[#D4FF3F]">Women</Link></li>
              <li><Link href="/unisex" className="hover:text-[#D4FF3F]">Unisex</Link></li>
            </ul>
          </div>

          {/* Specials */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#FF90C2]">
              Drifty Lab
            </h3>
            <ul className="space-y-2 text-sm text-[#DDDDDD]">
              <li><Link href="/fit-finder" className="hover:text-[#FF90C2]">Fit Finder</Link></li>
              <li><Link href="/roulette" className="hover:text-[#FF90C2]">Drifty Roulette</Link></li>
              <li><Link href="/steals" className="hover:text-[#FF90C2]">Drifty Steals</Link></li>
              <li><Link href="/bundles" className="hover:text-[#FF90C2]">Outfit Bundles</Link></li>
              <li><Link href="/archive" className="hover:text-[#FF90C2]">The Archive</Link></li>
              <li><Link href="/mystery-box" className="hover:text-[#FF90C2]">Mystery Box</Link></li>
              <li><Link href="/sell-to-drifty" className="hover:text-[#FF90C2]">Sell to Drifty</Link></li>
            </ul>
          </div>

          {/* Help */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#A6DDFF]">
              Help
            </h3>
            <ul className="space-y-2 text-sm text-[#DDDDDD]">
              <li><Link href="/track-order" className="hover:text-[#A6DDFF]">Track Order</Link></li>
              <li><Link href="/faq" className="hover:text-[#A6DDFF]">FAQs</Link></li>
              <li><Link href="/size-guide" className="hover:text-[#A6DDFF]">Size Guide</Link></li>
              <li><Link href="/condition-guide" className="hover:text-[#A6DDFF]">Condition Guide</Link></li>
              <li><Link href="/contact" className="hover:text-[#A6DDFF]">Contact Support</Link></li>
              <li><Link href="/about" className="hover:text-[#A6DDFF]">About Us</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#B9A5FF]">
              Policies
            </h3>
            <ul className="space-y-2 text-sm text-[#DDDDDD]">
              <li><Link href="/shipping-policy" className="hover:text-[#B9A5FF]">Shipping Policy</Link></li>
              <li><Link href="/return-policy" className="hover:text-[#B9A5FF]">Return Policy</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-[#B9A5FF]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#B9A5FF]">Terms &amp; Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t-2 border-[#333333] flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-[#AAAAAA]">
          <p>© {new Date().getFullYear()} drifty. All rights reserved. Prices in INR (₹).</p>
          <div className="flex flex-wrap items-center gap-2">
            {["UPI", "CARDS", "NET BANKING", "COD", "RAZORPAY"].map((badge) => (
              <span
                key={badge}
                className="px-2 py-0.5 bg-[#222222] text-[#FFFDF5] border border-[#555555] text-[10px] font-bold"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
