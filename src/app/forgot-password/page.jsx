"use client";

import { useState } from "react";
import Link from "next/link";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setSent(true);
      toast.success("Check your inbox for reset instructions.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StorefrontShell>
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="p-7 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] space-y-5">
          <h1 className="text-2xl font-black uppercase">Forgot Password</h1>
          {sent ? (
            <p className="text-sm font-medium bg-[#D4FF3F] p-4 border-2 border-[#111111]">
              If an account exists for <strong>{email}</strong>, we&apos;ve sent a reset
              link that expires in 1 hour.
            </p>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              <Input
                label="Account Email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button type="submit" loading={loading} className="w-full">
                Send Reset Link
              </Button>
            </form>
          )}
          <Link href="/login" className="block text-center font-mono text-xs font-bold underline">
            ← Back to Login
          </Link>
        </div>
      </div>
    </StorefrontShell>
  );
}

