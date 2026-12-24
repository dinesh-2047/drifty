"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowRight } from "lucide-react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Misc";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (res?.error) {
        toast.error("Invalid email or password.");
      } else {
        toast.success("Welcome back to drifty!");
        router.push("/account");
        router.refresh();
      }
    } catch {
      toast.error("Unable to sign in right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StorefrontShell>
      <div className="max-w-md mx-auto px-4 py-14 md:py-20">
        <div className="p-7 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] space-y-6">
          <div className="text-center space-y-2">
            <Logo className="text-4xl" />
            <h1 className="text-2xl font-black uppercase">Sign In</h1>
            <p className="text-xs font-mono text-[#555555]">
              Access orders, wishlist, Fit Finder &amp; Drifty Points.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <Input
              label="Password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            <div className="text-right">
              <Link
                href="/forgot-password"
                className="font-mono text-xs font-bold underline"
              >
                Forgot password?
              </Link>
            </div>
            <Button type="submit" loading={loading} className="w-full" size="lg">
              Sign In <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <div className="text-center pt-4 border-t-2 border-dashed border-[#111111] text-sm">
            New to drifty?{" "}
            <Link href="/register" className="font-black underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}

