"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Misc";
import { toast } from "sonner";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    referralCode: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Registration failed");
      toast.success("Account created! Sign in to start thrifting.");
      router.push("/login");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <StorefrontShell>
      <div className="max-w-md mx-auto px-4 py-12 md:py-16">
        <div className="p-7 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] space-y-6">
          <div className="text-center space-y-2">
            <Logo className="text-4xl" />
            <h1 className="text-2xl font-black uppercase">Join Drifty</h1>
            <p className="text-xs font-mono text-[#555555]">
              Get drop alerts, Fit Finder &amp; Drifty Points.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Aarav Sharma"
            />
            <Input
              label="Email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
            <Input
              label="Phone (Optional)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 9876543210"
            />
            <Input
              label="Password"
              type="password"
              required
              helper="Min 8 chars, include at least 1 letter & 1 number."
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
            />
            <Input
              label="Referral Code (Optional)"
              value={form.referralCode}
              onChange={(e) => setForm({ ...form, referralCode: e.target.value })}
              placeholder="DRFXXXXXX"
            />
            <Button type="submit" loading={loading} className="w-full" size="lg">
              Create Account <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <div className="text-center pt-4 border-t-2 border-dashed border-[#111111] text-sm">
            Already have an account?{" "}
            <Link href="/login" className="font-black underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}

