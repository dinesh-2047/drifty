"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  User,
  Package,
  MapPin,
  Award,
  Bell,
  MessageSquare,
  LogOut,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { INDIAN_STATES, ORDER_STATUS_META, RETURN_REASONS, SUPPORT_CATEGORIES } from "@/constants";
import { formatINR } from "@/utils/currency";
import { toast } from "sonner";
import { cn } from "@/utils/helpers";

export default function AccountPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [tab, setTab] = useState("overview");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [newAddress, setNewAddress] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    addressLine1: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
    isDefault: true,
  });

  const [ticketForm, setTicketForm] = useState({
    category: SUPPORT_CATEGORIES[0],
    subject: "",
    orderNumber: "",
    message: "",
  });

  const loadAccount = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/account/me");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const json = await res.json();
      setData(json.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated") loadAccount();
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  const addAddress = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/account/me", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_address", address: newAddress }),
    });
    const json = await res.json();
    if (!res.ok) return toast.error(json.error || "Could not save address");
    toast.success("Address saved!");
    loadAccount();
  };

  const deleteAddress = async (addressId) => {
    await fetch("/api/account/me", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_address", addressId }),
    });
    toast.success("Address removed");
    loadAccount();
  };

  const createTicket = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...ticketForm,
        name: data?.user?.name || session?.user?.name || "Customer",
        email: data?.user?.email || session?.user?.email || "",
      }),
    });
    const json = await res.json();
    if (!res.ok) return toast.error(json.error || "Could not submit ticket");
    toast.success(`Support ticket ${json.data.ticketNumber} created!`);
    setTicketForm({ category: SUPPORT_CATEGORIES[0], subject: "", orderNumber: "", message: "" });
    loadAccount();
  };

  if (loading || !data) {
    return (
      <StorefrontShell>
        <div className="max-w-6xl mx-auto px-4 py-16 font-mono text-center">
          Loading your account...
        </div>
      </StorefrontShell>
    );
  }

  const { user, addresses = [], orders = [], loyaltyTx = [], creditTx = [], notifications = [], tickets = [], wrapped } = data;
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const tabs = [
    { id: "overview", label: "Overview", icon: User },
    { id: "orders", label: `Orders (${orders.length})`, icon: Package },
    { id: "addresses", label: "Addresses", icon: MapPin },
    { id: "rewards", label: "Drifty Points", icon: Award },
    { id: "notifications", label: `Alerts${unreadCount ? ` (${unreadCount})` : ""}`, icon: Bell },
    { id: "support", label: "Support", icon: MessageSquare },
  ];

  return (
    <StorefrontShell>
      <div className="max-w-[1320px] mx-auto px-4 md:px-6 py-8 md:py-10">
        {/* Header */}
        <div className="mb-8 p-6 bg-[#D4FF3F] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase">Account Dashboard</p>
            <h1 className="text-3xl md:text-4xl font-black uppercase">
              Hey, {user?.name || "Thrifter"}
            </h1>
            <p className="font-mono text-xs mt-1">{user?.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/fit-finder"
              className="px-4 py-2 bg-[#FFFFFF] border-2 border-[#111111] shadow-[2px_2px_0px_#111111] rounded-[4px] font-mono text-xs font-bold uppercase"
            >
              Fit Finder
            </Link>
            <Button
              variant="black"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-4 min-h-[42px] font-mono text-xs font-bold uppercase border-2 border-[#111111] rounded-[4px] cursor-pointer",
                  tab === t.id
                    ? "bg-[#111111] text-[#D4FF3F]"
                    : "bg-[#FFFFFF] shadow-[2px_2px_0px_#111111] hover:bg-[#D4FF3F]"
                )}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {tab === "overview" ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Orders" value={orders.length} bg="#FFFFFF" />
              <StatCard label="Drifty Points" value={user?.loyaltyPoints || 0} bg="#D4FF3F" />
              <StatCard label="Store Credit" value={formatINR(user?.storeCreditPaise || 0)} bg="#A6DDFF" />
              <StatCard label="Referral Code" value={user?.referralCode || "—"} bg="#FF90C2" />
            </div>

            {/* Drifty Wrapped */}
            <div className="p-6 bg-[#111111] text-[#FFFDF5] border-[3px] border-[#111111] shadow-[6px_6px_0px_#D4FF3F] rounded-[6px] space-y-4">
              <div className="flex items-center gap-2 text-[#D4FF3F] font-mono text-xs font-bold uppercase">
                <Sparkles className="w-4 h-4" /> Your Drifty Wrapped
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 border-2 border-[#FFFDF5] rounded-[4px]">
                  <p className="font-mono text-xs text-[#CCCCCC]">PRE-OWNED ITEMS BOUGHT</p>
                  <p className="font-mono text-3xl font-bold text-[#D4FF3F]">
                    {wrapped?.totalItemsBought || 0}
                  </p>
                </div>
                <div className="p-4 border-2 border-[#FFFDF5] rounded-[4px]">
                  <p className="font-mono text-xs text-[#CCCCCC]">EST. SAVINGS VS MRP</p>
                  <p className="font-mono text-3xl font-bold text-[#FF90C2]">
                    {formatINR(wrapped?.totalSavingsPaise || 0)}
                  </p>
                </div>
                <div className="p-4 border-2 border-[#FFFDF5] rounded-[4px]">
                  <p className="font-mono text-xs text-[#CCCCCC]">TOTAL SPENT</p>
                  <p className="font-mono text-3xl font-bold text-[#A6DDFF]">
                    {formatINR(wrapped?.totalSpentPaise || 0)}
                  </p>
                </div>
              </div>
              <p className="font-mono text-[11px] text-[#AAAAAA]">
                Savings calculated only against original retail MRPs recorded on items you purchased.
              </p>
            </div>
          </div>
        ) : null}

        {tab === "orders" ? (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="p-10 bg-[#FFFFFF] border-2 border-dashed border-[#111111] text-center">
                No orders yet. <Link href="/shop" className="underline font-bold">Start thrifting</Link>.
              </div>
            ) : (
              orders.map((o) => (
                <div
                  key={o._id}
                  className="p-5 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-lg">{o.orderNumber}</span>
                      <Badge
                        style={{
                          backgroundColor: ORDER_STATUS_META[o.status]?.color || "#FFFDF5",
                        }}
                      >
                        {ORDER_STATUS_META[o.status]?.label || o.status}
                      </Badge>
                    </div>
                    <p className="text-xs font-mono text-[#555555]">
                      {new Date(o.createdAt).toLocaleDateString("en-IN")} · {o.items?.length} item(s) · {formatINR(o.pricing?.totalPaise || 0)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/track-order?order=${encodeURIComponent(o.orderNumber)}`}
                      className="px-4 py-2 bg-[#D4FF3F] border-2 border-[#111111] rounded-[4px] font-mono text-xs font-bold uppercase"
                    >
                      Track
                    </Link>
                    {o.status === "delivered" ? (
                      <Link
                        href={`/track-order?order=${encodeURIComponent(o.orderNumber)}`}
                        className="px-4 py-2 bg-[#FFFDF5] border-2 border-[#111111] rounded-[4px] font-mono text-xs font-bold uppercase inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Return Eligible
                      </Link>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : null}

        {tab === "addresses" ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              {addresses.map((a) => (
                <div
                  key={a._id}
                  className="p-4 bg-[#FFFFFF] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] rounded-[4px] flex justify-between items-start gap-3"
                >
                  <div className="text-sm">
                    <Badge tone="lime" className="mb-1">{a.label}</Badge>
                    <p className="font-bold">{a.fullName} · {a.phone}</p>
                    <p>{a.addressLine1}, {a.city}, {a.state} - {a.pincode}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteAddress(a._id)}
                    className="p-2 border-2 border-[#111111] rounded-[4px] hover:bg-[#FF7849] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <form
              onSubmit={addAddress}
              className="p-5 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] space-y-3"
            >
              <h2 className="font-black uppercase text-lg">Add New Address</h2>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Label" value={newAddress.label} onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })} />
                <Input label="Full Name" required value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} />
              </div>
              <Input label="Phone" required value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} />
              <Input label="Street Address" required value={newAddress.addressLine1} onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })} />
              <div className="grid grid-cols-3 gap-3">
                <Input label="City" required value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} />
                <Select label="State" value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}>
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </Select>
                <Input label="Pincode" required maxLength={6} value={newAddress.pincode} onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })} />
              </div>
              <Button type="submit" className="w-full">Save Address</Button>
            </form>
          </div>
        ) : null}

        {tab === "rewards" ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-5 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] space-y-3">
              <h2 className="font-black uppercase text-lg">Drifty Points Ledger</h2>
              {loyaltyTx.length === 0 ? (
                <p className="text-sm text-[#555555]">Earn 5 points per ₹100 on delivered orders.</p>
              ) : (
                loyaltyTx.map((tx) => (
                  <div key={tx._id} className="flex justify-between text-sm border-b border-dashed border-[#111111] pb-2">
                    <span>{tx.description}</span>
                    <span className={cn("font-mono font-bold", tx.points > 0 ? "text-[#166534]" : "text-[#C62828]")}>
                      {tx.points > 0 ? `+${tx.points}` : tx.points} pts
                    </span>
                  </div>
                ))
              )}
            </div>
            <div className="p-5 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] space-y-3">
              <h2 className="font-black uppercase text-lg">Store Credit History</h2>
              {creditTx.length === 0 ? (
                <p className="text-sm text-[#555555]">No store credit transactions yet.</p>
              ) : (
                creditTx.map((tx) => (
                  <div key={tx._id} className="flex justify-between text-sm border-b border-dashed border-[#111111] pb-2">
                    <span>{tx.description}</span>
                    <span className="font-mono font-bold">
                      {tx.amountPaise > 0 ? "+" : ""}
                      {formatINR(tx.amountPaise)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}

        {tab === "notifications" ? (
          <div className="space-y-3">
            {unreadCount > 0 ? (
              <Button
                size="sm"
                onClick={async () => {
                  await fetch("/api/account/me", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "mark_notifications_read" }),
                  });
                  loadAccount();
                }}
              >
                Mark all read
              </Button>
            ) : null}
            {notifications.length === 0 ? (
              <p className="p-8 bg-[#FFFFFF] border-2 border-dashed border-[#111111] text-center">No notifications yet.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id}
                  className={cn(
                    "p-4 border-2 border-[#111111] rounded-[4px]",
                    n.isRead ? "bg-[#FFFFFF]" : "bg-[#D4FF3F]"
                  )}
                >
                  <p className="font-bold text-sm">{n.title}</p>
                  <p className="text-xs">{n.message}</p>
                </div>
              ))
            )}
          </div>
        ) : null}

        {tab === "support" ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={createTicket}
              className="p-5 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] space-y-3"
            >
              <h2 className="font-black uppercase text-lg">Open a Support Ticket</h2>
              <Select label="Issue Category" value={ticketForm.category} onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}>
                {SUPPORT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
              <Input label="Order Number (Optional)" value={ticketForm.orderNumber} onChange={(e) => setTicketForm({ ...ticketForm, orderNumber: e.target.value })} />
              <Input label="Subject" required value={ticketForm.subject} onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })} />
              <Textarea label="How can we help?" required value={ticketForm.message} onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })} />
              <Button type="submit" className="w-full">Submit Ticket</Button>
            </form>
            <div className="space-y-3">
              <h2 className="font-black uppercase text-lg">Your Tickets</h2>
              {tickets.length === 0 ? (
                <p className="text-sm text-[#555555]">No open support tickets.</p>
              ) : (
                tickets.map((t) => (
                  <div key={t._id} className="p-4 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px]">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-mono text-xs font-bold">{t.ticketNumber}</span>
                      <Badge tone="sky">{t.status}</Badge>
                    </div>
                    <p className="font-bold text-sm">{t.subject}</p>
                    <p className="text-xs text-[#555555]">{t.category}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}
      </div>
    </StorefrontShell>
  );
}

function StatCard({ label, value, bg }) {
  return (
    <div
      className="p-5 border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px]"
      style={{ backgroundColor: bg }}
    >
      <p className="font-mono text-[11px] font-bold uppercase text-[#111111]/75">{label}</p>
      <p className="font-mono text-2xl md:text-3xl font-bold mt-1">{value}</p>
    </div>
  );
}

