"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Loader2,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { ProductImage } from "../components/ProductImage";

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    updateQuantity,
    removeFromCart,
    getTotalPrice,
    clearCart,
    loading,
  } = useCart();

  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function changeCart(action) {
    setPending(true);
    setError("");
    try {
      await action();
    } catch {
      setError("Couldn’t update your cart. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      className="storefront min-h-screen bg-[#f7f5f2] flex flex-col text-foreground"
    >
      <Navbar />

      <main
        className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full"
      >
        {/* Back Button */}
        <button



          onClick={() => router.push("/homePage")}
          className="flex items-center gap-2 text-market-muted hover:underline cursor-pointer mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Continue Shopping</span>
        </button>

        {/* Header */}
        <div
          className="mb-8"
        >
          <h1 className="market-heading mb-2">
            Shopping Cart
          </h1>
          {!loading && (
            <p className="text-market-muted">
              {cart.length} {cart.length === 1 ? "item" : "items"} in your cart
            </p>
          )}
        </div>

        {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}

        {/* STATES */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Loader2 className="h-12 w-12 motion-safe:animate-spin text-foreground mx-auto mb-4" />
              <p className="text-market-muted">Loading your cart...</p>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div
            className="bg-white rounded-lg shadow-sm p-6 text-center sm:p-12"
          >
            <ShoppingCart className="h-24 w-24 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              Your cart is empty
            </h2>
            <p className="text-market-muted mb-6">
              Find something you like in the shop.
            </p>
            <button
              onClick={() => router.push("/homePage")}
              className="bg-[#6f6451] text-white px-6 py-3 rounded-sm font-semibold hover:bg-[#554c3e] transition"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item) => (
                <div
                  key={item._id}
                  className="rounded-sm border border-[#e6e1d8] bg-white p-4 sm:p-6"
                >
                  <div className="flex gap-4">
                    <div className="w-16 shrink-0 overflow-hidden rounded-sm sm:w-28">
                      <ProductImage key={item.image} src={item.image} alt="" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="break-words text-lg font-semibold text-foreground">
                        {item.hasProductPage ? <Link href={"/product/" + item._id} className="hover:underline">{item.name}</Link> : item.name}
                      </h3>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        {/* Price */}
                        <div>
                          <p className="text-xl font-bold text-foreground">
                            ₹{item.price.toFixed(2)}
                          </p>
                          <p className="text-sm text-[#8c8275]">
                            ₹{(item.price * item.quantity).toFixed(2)} total
                          </p>
                        </div>

                        {/* Quantity */}
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() =>
                              changeCart(() => updateQuantity(
                                item._id,
                                item.quantity - 1
                              ))
                            }
                            disabled={pending}
                            className="size-11 rounded-sm bg-[#6f6451] text-white disabled:opacity-50"
                            aria-label={"Decrease quantity of " + item.name}
                          >
                            <Minus className="h-4 w-4 mx-auto" />
                          </button>

                          <span className="w-6 text-center text-foreground">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              changeCart(() => updateQuantity(
                                item._id,
                                item.quantity + 1
                              ))
                            }
                            disabled={pending}
                            className="size-11 rounded-sm bg-[#6f6451] text-white disabled:opacity-50"
                            aria-label={"Increase quantity of " + item.name}
                          >
                            <Plus className="h-4 w-4 mx-auto" />
                          </button>

                          <button
                            onClick={() => changeCart(() => removeFromCart(item._id))}
                            disabled={pending}
                            aria-label={"Remove " + item.name}
                            className="flex size-11 items-center justify-center text-red-700 disabled:opacity-50"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div
              className="lg:col-span-1"
            >
              <div className="rounded-sm border border-[#e6e1d8] bg-white p-4 text-foreground sm:p-6 lg:sticky lg:top-24">
                <h2 className="text-xl font-bold mb-4">
                  Order Summary
                </h2>

                <div className="space-y-3 text-market-muted">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>₹{getTotalPrice().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="text-green-600">Free</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between font-bold text-foreground">
                    <span>Total</span>
                    <span>₹{getTotalPrice().toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    const token = localStorage.getItem("token");
                    if (token) {
                      router.push("/checkout/address");
                    } else {
                      router.push(
                        "/auth/login?redirect=/checkout/address"
                      );
                    }
                  }}
                  className="w-full bg-[#6f6451] text-white py-3 rounded-lg mt-6 hover:bg-[#8c8275] transition"
                >
                  Proceed to Checkout
                </button>

                <button
                  onClick={() => changeCart(clearCart)}
                  disabled={pending}
                  className="w-full border mt-3 py-2 hover:bg-[#f7f5f2] rounded-lg"
                >
                  Clear Cart
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
