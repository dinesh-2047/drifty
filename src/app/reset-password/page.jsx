"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { toast } from "sonner";

function ResetForm() {
  const sp = useSearchParams();
  const router = useRouter();
  const token = sp.get("token") || "";
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Reset failed");
      toast.success("Password updated! Sign in now.");
      router.push("/login");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        label="New Password"
        type="password"
        required
        minLength={8}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <Button type="submit" loading={loading} className="w-full">
        Update Password
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <StorefrontShell>
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="p-7 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] space-y-5">
          <h1 className="text-2xl font-black uppercase">Reset Password</h1>
          <Suspense fallback={null}>
            <ResetForm />
          </Suspense>
        </div>
      </div>
    </StorefrontShell>
  );
}

