"use client";

import { useState } from "react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { SUPPORT_CATEGORIES } from "@/constants";
import { toast } from "sonner";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    category: SUPPORT_CATEGORIES[0],
    orderNumber: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not submit");
      toast.success(`Ticket ${json.data.ticketNumber} created! We'll reply soon.`);
      setForm({ name: "", email: "", category: SUPPORT_CATEGORIES[0], orderNumber: "", subject: "", message: "" });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <StorefrontShell>
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <div className="p-6 bg-[#B9A5FF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px]">
          <h1 className="text-3xl md:text-5xl font-black uppercase">Contact Support</h1>
          <p className="text-sm font-medium mt-1">
            Questions about an order, sizing, or returns? Open a ticket and our team responds within 24 hours.
          </p>
        </div>
        <form onSubmit={onSubmit} className="p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {SUPPORT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Input label="Order Number (Optional)" value={form.orderNumber} onChange={(e) => setForm({ ...form, orderNumber: e.target.value })} />
          </div>
          <Input label="Subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <Textarea label="Message" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          <Button type="submit" loading={loading} className="w-full" size="lg">Send Message</Button>
        </form>
      </div>
    </StorefrontShell>
  );
}

