"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CreditCard, CheckCircle } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";

interface Shipping {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zip: string;
}

const emptyShipping: Shipping = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  zip: "",
};

function validateShipping(s: Shipping): string | null {
  if (!s.name.trim()) return "Name is required";
  if (!s.email.trim()) return "Email is required";
  if (!s.address.trim()) return "Address is required";
  if (!s.city.trim()) return "City is required";
  if (!s.zip.trim()) return "ZIP code is required";
  return null;
}

export default function CheckoutPage() {
  const { items, getTotal, clearCart } = useCartStore();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [shipping, setShipping] = useState<Shipping>(emptyShipping);
  const [error, setError] = useState<string | null>(null);

  const subtotal = getTotal();
  const shippingCost = subtotal >= 50 ? 0 : 5;
  const tax = subtotal * 0.1;
  const total = subtotal + shippingCost + tax;

  if (items.length === 0 && !success) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Nothing to checkout</h1>
        <p className="mt-2 text-muted-foreground">
          Your cart is empty. Add some products first.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const handleSubmit = async () => {
    const validationError = validateShipping(shipping);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            productName: i.productName,
            qualityId: i.qualityId,
            qualityName: i.qualityName,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
            designData: i.designData,
          })),
          total,
          shipping,
        }),
      });

      if (!res.ok) {
        setError("Failed to place order. Please try again.");
        setSubmitting(false);
        return;
      }
    } catch {
      setError("Network error. Please check your connection.");
      setSubmitting(false);
      return;
    }

    clearCart();
    setSuccess(true);
    setSubmitting(false);
  };

  if (success) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
        <h1 className="mt-6 text-2xl font-bold">Order Placed!</h1>
        <p className="mt-2 text-muted-foreground">
          Thank you for your order. Your order has been confirmed.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/cart"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Cart
      </Link>

      <h1 className="text-2xl font-bold">Checkout</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <h2 className="text-lg font-semibold">Shipping Details</h2>
          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium">Full Name *</label>
                <input
                  value={shipping.name}
                  onChange={(e) => setShipping({ ...shipping, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Email *</label>
                <input
                  type="email"
                  value={shipping.email}
                  onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  placeholder="john@example.com"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium">Phone</label>
              <input
                value={shipping.phone}
                onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                placeholder="+62 812-3456-7890"
              />
            </div>
            <div>
              <label className="text-xs font-medium">Address *</label>
              <input
                value={shipping.address}
                onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                placeholder="Jl. Contoh No. 123"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium">City *</label>
                <input
                  value={shipping.city}
                  onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  placeholder="Jakarta"
                />
              </div>
              <div>
                <label className="text-xs font-medium">ZIP Code *</label>
                <input
                  value={shipping.zip}
                  onChange={(e) => setShipping({ ...shipping, zip: e.target.value })}
                  className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  placeholder="12345"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-lg font-semibold">Order Summary</h2>
          <div className="mt-4 space-y-3 rounded-lg border p-4">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{item.productName}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.qualityName} x {item.quantity}
                  </p>
                </div>
                <p className="font-semibold">${item.subtotal.toFixed(2)}</p>
              </div>
            ))}

            <div className="border-t pt-3 space-y-1">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? "FREE" : `$${shippingCost.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Tax (10%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t pt-2 text-lg font-bold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-500">{error}</p>
            )}

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <CreditCard className="h-4 w-4" />
              {submitting ? "Processing..." : `Pay $${total.toFixed(2)}`}
            </button>

            <p className="text-center text-[10px] text-muted-foreground">
              Mock payment — no real charge will be made
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
