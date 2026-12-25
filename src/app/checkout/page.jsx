"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ShieldCheck,
  Truck,
  CreditCard,
  Banknote,
  Lock,
  ArrowRight,
  Clock,
} from "lucide-react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Misc";
import { useCartStore } from "@/store/cart-store";
import { INDIAN_STATES } from "@/constants";
import { formatINR } from "@/utils/currency";
import { toast } from "sonner";
import { cn } from "@/utils/helpers";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, couponCode, clearCart, ensureGuestToken } = useCartStore();

  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    landmark: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
    country: "India",
  });
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [couponInput, setCouponInput] = useState(couponCode || "");
  const [customerNote, setCustomerNote] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [usePoints, setUsePoints] = useState(0);
  const [quote, setQuote] = useState(null);
  const [quoting, setQuoting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    setMounted(true);
    if (session?.user?.email) setEmail((prev) => prev || session.user.email);
  }, [session]);

  useEffect(() => {
    if (!session?.user) return;
    fetch("/api/account/me")
      .then((r) => r.json())
      .then((j) => {
        if (j?.data?.user) setUserProfile(j.data.user);
        const defAddr = j?.data?.addresses?.find((a) => a.isDefault) || j?.data?.addresses?.[0];
        if (defAddr) {
          setAddress({
            fullName: defAddr.fullName,
            phone: defAddr.phone,
            addressLine1: defAddr.addressLine1,
            addressLine2: defAddr.addressLine2 || "",
            landmark: defAddr.landmark || "",
            city: defAddr.city,
            state: defAddr.state,
            pincode: defAddr.pincode,
            country: "India",
          });
        }
      })
      .catch(() => {});
  }, [session]);

  const fetchQuote = async (overrideCoupon) => {
    if (!items.length) return;
    setQuoting(true);
    try {
      const res = await fetch("/api/checkout/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          pincode: address.pincode,
          paymentMethod,
          couponCode: overrideCoupon ?? couponInput,
          usePoints: Number(usePoints) || 0,
          email,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not calculate total");
      setQuote(json.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setQuoting(false);
    }
  };

  useEffect(() => {
    if (mounted && items.length > 0) {
      fetchQuote();
    }
  }, [mounted, paymentMethod, items.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (typeof window === "undefined") return resolve(false);
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!acceptedTerms) {
      toast.error("Please accept the terms & return policy to continue.");
      return;
    }
    setSubmitting(true);
    try {
      const guestToken = ensureGuestToken();
      const idempotencyKey = `chk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

      const res = await fetch("/api/checkout/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          email,
          shippingAddress: address,
          billingSameAsShipping: true,
          paymentMethod,
          couponCode: couponInput.trim().toUpperCase(),
          usePoints: Number(usePoints) || 0,
          customerNote,
          acceptedTerms: true,
          guestToken,
          idempotencyKey,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Checkout failed");

      const { order, paymentRequired, razorpay } = json.data;

      if (!paymentRequired) {
        clearCart();
        router.push(`/order-success/${order.orderNumber}`);
        return;
      }

      if (!razorpay?.configured) {
        toast.info(
          "Your items are reserved! Online payment is temporarily unavailable — check your order status or choose Cash on Delivery."
        );
        clearCart();
        router.push(`/order-success/${order.orderNumber}?mode=pending_payment`);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error("Could not load Razorpay checkout SDK. Please retry.");
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: razorpay.keyId,
        amount: razorpay.amount,
        currency: razorpay.currency,
        name: "drifty",
        description: `Order ${order.orderNumber}`,
        order_id: razorpay.orderId,
        prefill: {
          name: address.fullName,
          email,
          contact: address.phone,
        },
        theme: { color: "#111111" },
        handler: async (response) => {
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: order._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });
          const verifyJson = await verifyRes.json();
          if (verifyRes.ok && verifyJson.data?.verified) {
            clearCart();
            router.push(`/order-success/${order.orderNumber}`);
          } else {
            toast.error(verifyJson.error || "Payment verification failed.");
          }
        },
        modal: {
          ondismiss: () => {
            toast.warning(
              "Payment cancelled. Your items stay reserved briefly — retry from your order link."
            );
            setSubmitting(false);
          },
        },
      });
      rzp.open();
    } catch (err) {
      toast.error(err.message);
      setSubmitting(false);
    }
  };

  if (!mounted) {
    return (
      <StorefrontShell>
        <div className="max-w-5xl mx-auto px-4 py-16 font-mono text-center">
          Loading checkout...
        </div>
      </StorefrontShell>
    );
  }

  if (items.length === 0) {
    return (
      <StorefrontShell>
        <div className="max-w-3xl mx-auto px-4 py-16">
          <EmptyState
            title="Nothing to check out"
            description="Your bag is empty. Pick out a 1-of-1 piece first!"
            actionHref="/shop"
            actionLabel="Browse Thrift"
          />
        </div>
      </StorefrontShell>
    );
  }

  const pricing = quote?.pricing || {
    subtotalPaise: items.reduce((s, i) => s + i.sellingPricePaise * i.quantity, 0),
    discountPaise: 0,
    shippingPaise: 0,
    codFeePaise: paymentMethod === "cod" ? 4900 : 0,
    taxPaise: 0,
    totalPaise: items.reduce((s, i) => s + i.sellingPricePaise * i.quantity, 0),
  };

  return (
    <StorefrontShell>
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-8 md:py-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-4 border-b-[3px] border-[#111111]">
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight">
            Checkout
          </h1>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#D4FF3F] border-2 border-[#111111] font-mono text-xs font-bold uppercase">
            <Clock className="w-3.5 h-3.5" /> 15-min atomic hold on order placement
          </span>
        </div>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Contact */}
            <section className="p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] space-y-4">
              <h2 className="font-black uppercase text-lg flex items-center gap-2">
                <span className="w-7 h-7 bg-[#D4FF3F] border-2 border-[#111111] inline-flex items-center justify-center font-mono text-xs">
                  1
                </span>
                Contact Information
              </h2>
              <Input
                label="Email Address"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                helper="Order confirmation & tracking updates go here."
              />
            </section>

            {/* Step 2: Shipping Address */}
            <section className="p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] space-y-4">
              <h2 className="font-black uppercase text-lg flex items-center gap-2">
                <span className="w-7 h-7 bg-[#A6DDFF] border-2 border-[#111111] inline-flex items-center justify-center font-mono text-xs">
                  2
                </span>
                Shipping Address (India)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  required
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                />
                <Input
                  label="Phone Number"
                  required
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  placeholder="9876543210"
                />
              </div>
              <Input
                label="House / Flat / Street Address"
                required
                value={address.addressLine1}
                onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Area / Locality (Optional)"
                  value={address.addressLine2}
                  onChange={(e) => setAddress({ ...address, addressLine2: e.target.value })}
                />
                <Input
                  label="Landmark (Optional)"
                  value={address.landmark}
                  onChange={(e) => setAddress({ ...address, landmark: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="City"
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                />
                <Select
                  label="State"
                  required
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </Select>
                <Input
                  label="Pincode"
                  required
                  maxLength={6}
                  value={address.pincode}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                    })
                  }
                  placeholder="400001"
                />
              </div>
            </section>

            {/* Step 3: Payment */}
            <section className="p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] space-y-4">
              <h2 className="font-black uppercase text-lg flex items-center gap-2">
                <span className="w-7 h-7 bg-[#FF90C2] border-2 border-[#111111] inline-flex items-center justify-center font-mono text-xs">
                  3
                </span>
                Payment Method
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("razorpay")}
                  className={cn(
                    "p-4 text-left border-[3px] border-[#111111] rounded-[4px] flex items-start gap-3 cursor-pointer",
                    paymentMethod === "razorpay"
                      ? "bg-[#D4FF3F] shadow-[4px_4px_0px_#111111]"
                      : "bg-[#FFFDF5]"
                  )}
                >
                  <CreditCard className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-black uppercase text-sm">UPI / Card / NetBanking</p>
                    <p className="text-xs text-[#333333]">
                      Secure checkout via Razorpay (GPay, PhonePe, Cards, Wallets).
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={cn(
                    "p-4 text-left border-[3px] border-[#111111] rounded-[4px] flex items-start gap-3 cursor-pointer",
                    paymentMethod === "cod"
                      ? "bg-[#D4FF3F] shadow-[4px_4px_0px_#111111]"
                      : "bg-[#FFFDF5]"
                  )}
                >
                  <Banknote className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-black uppercase text-sm">Cash on Delivery</p>
                    <p className="text-xs text-[#333333]">
                      Pay when delivered (+₹49 handling fee on eligible orders).
                    </p>
                  </div>
                </button>
              </div>

              <Textarea
                label="Order Note (Optional)"
                rows={2}
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Delivery instructions or gift note..."
              />

              <label className="flex items-start gap-2.5 text-xs font-medium cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#111111]"
                />
                <span>
                  I accept the{" "}
                  <Link href="/terms" className="underline font-bold">
                    Terms &amp; Conditions
                  </Link>{" "}
                  and{" "}
                  <Link href="/return-policy" className="underline font-bold">
                    Return Policy
                  </Link>
                  . I understand most thrift pieces are pre-owned and 1-of-1.
                </span>
              </label>
            </section>
          </div>

          {/* Right Summary */}
          <aside className="lg:col-span-5">
            <div className="sticky top-28 p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] space-y-5">
              <h2 className="text-xl font-black uppercase border-b-2 border-[#111111] pb-2">
                Order Summary ({items.length})
              </h2>

              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3">
                    <img
                      src={item.imageUrl || "/placeholder-garment.svg"}
                      alt={item.name}
                      className="w-14 h-16 object-cover border-2 border-[#111111] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate">{item.name}</p>
                      <p className="font-mono text-[11px] text-[#555555]">
                        Size {item.labelSize} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono text-sm font-bold">
                      {formatINR(item.sellingPricePaise * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="COUPON CODE"
                  className="flex-1 min-h-[42px] px-3 border-2 border-[#111111] rounded-[4px] font-mono text-xs uppercase"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="white"
                  loading={quoting}
                  onClick={() => fetchQuote(couponInput)}
                >
                  Apply
                </Button>
              </div>

              {userProfile?.loyaltyPoints > 0 ? (
                <div className="p-3 bg-[#FFFDF5] border-2 border-[#111111] rounded-[4px] flex items-center justify-between gap-2 text-xs">
                  <span>
                    Use Drifty Points (<strong>{userProfile.loyaltyPoints}</strong> avail = ₹
                    {userProfile.loyaltyPoints})
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={userProfile.loyaltyPoints}
                    value={usePoints}
                    onChange={(e) => setUsePoints(Math.min(userProfile.loyaltyPoints, Number(e.target.value) || 0))}
                    onBlur={() => fetchQuote()}
                    className="w-20 px-2 py-1 border-2 border-[#111111] font-mono text-xs"
                  />
                </div>
              ) : null}

              <div className="space-y-2 font-mono text-sm border-y-2 border-dashed border-[#111111] py-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold">{formatINR(pricing.subtotalPaise)}</span>
                </div>
                {pricing.discountPaise > 0 ? (
                  <div className="flex justify-between text-[#166534]">
                    <span>Coupon ({pricing.couponCode})</span>
                    <span className="font-bold">-{formatINR(pricing.discountPaise)}</span>
                  </div>
                ) : null}
                {pricing.pointsDiscountPaise > 0 ? (
                  <div className="flex justify-between text-[#166534]">
                    <span>Drifty Points</span>
                    <span className="font-bold">-{formatINR(pricing.pointsDiscountPaise)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-bold">
                    {pricing.shippingPaise === 0 ? "FREE" : formatINR(pricing.shippingPaise)}
                  </span>
                </div>
                {pricing.codFeePaise > 0 ? (
                  <div className="flex justify-between">
                    <span>COD Handling Fee</span>
                    <span className="font-bold">{formatINR(pricing.codFeePaise)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-xs text-[#666666]">
                  <span>Incl. GST</span>
                  <span>{formatINR(pricing.taxPaise || 0)}</span>
                </div>
              </div>

              <div className="flex justify-between text-2xl font-black">
                <span>TOTAL</span>
                <span className="font-mono">{formatINR(pricing.totalPaise)}</span>
              </div>

              <Button
                type="submit"
                size="lg"
                variant="lime"
                loading={submitting}
                className="w-full"
              >
                <Lock className="w-4 h-4" />
                {paymentMethod === "cod" ? "Place COD Order" : "Pay & Lock Order"}
                <ArrowRight className="w-4 h-4" />
              </Button>

              <div className="flex items-center justify-center gap-4 text-[11px] font-mono text-[#555555]">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Server-verified price
                </span>
                <span className="flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5" /> Tracked dispatch
                </span>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </StorefrontShell>
  );
}

