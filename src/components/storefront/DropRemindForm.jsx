"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { toast } from "sonner";

export default function DropRemindForm({ slug }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/drops/${slug}/remind`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not subscribe");
      toast.success("Reminder set! We'll email you when this drop unlocks.");
      setEmail("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-2 max-w-md">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@email.com"
        className="flex-1 min-h-[44px] px-3 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] text-sm font-medium"
      />
      <Button type="submit" loading={loading} variant="black">
        <Bell className="w-4 h-4" /> Remind Me
      </Button>
    </form>
  );
}

