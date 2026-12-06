"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "../../../app/context/CartContext";
import {
  ArrowRight,
  MapPin,
  Package,
  ShoppingBag,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import { CheckoutSteps } from "../../components/CheckoutSteps";

export default function CheckoutReview() {
  const router = useRouter();
  const { cart, getTotalPrice } = useCart();
  const [shippingAddress, setShippingAddress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (cart.length === 0) {
      router.push("/homePage");
      return;
    }

    const role = localStorage.getItem("role");
    if (role && role !== "buyer") {
      router.push("/homePage");
      return;
    }

    const storedAddr = sessionStorage.getItem("shippingAddress");
    if (!storedAddr) {
      router.push("/checkout/address");
      return;
    }

    setShippingAddress(JSON.parse(storedAddr));
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f5f2]">
        <Loader2 className="h-10 w-10 animate-spin text-market-muted" />
      </div>
    );
  }

  const subtotal = getTotalPrice();
  const shipping = 0;
  const total = subtotal + shipping;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="min-h-screen bg-[#f7f5f2] py-12 px-4"
    >
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="max-w-4xl mx-auto"
      >
        <CheckoutSteps current="Review" />

        {/* Back */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <button
            onClick={() => router.push("/checkout/address")}
            className="text-market-muted hover:underline flex items-center gap-2 cursor-pointer"
          >
            ← Back to Address
          </button>
        </motion.div>

        <h1 className="market-heading mb-8">
          Review Your Order
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT */}
          <div className="lg:col-span-2 space-y-6">
            {/* Address */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-gray-200 p-6"
            >
              <div className="flex justify-between mb-4">
                <h2 className="flex items-center gap-2 font-medium text-foreground">
                  <MapPin className="h-5 w-5" />
                  Shipping Address
                </h2>
                <button
                  onClick={() => router.push("/checkout/address")}
                  className="text-sm underline text-market-muted cursor-pointer"
                >
                  Change
                </button>
              </div>

              <p className="font-medium text-foreground">
                {shippingAddress.fullName}
              </p>
              <p className="text-sm text-market-muted">
                {shippingAddress.street}
              </p>
              <p className="text-sm text-market-muted">
                {shippingAddress.city}, {shippingAddress.state} –{" "}
                {shippingAddress.pincode}
              </p>
              <p className="text-sm text-market-muted">
                {shippingAddress.country}
              </p>
              <p className="text-sm text-[#8c8275] mt-1">
                Phone: {shippingAddress.phone}
              </p>
            </motion.div>

            {/* Items */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white border border-gray-200 p-6"
            >
              <h2 className="flex items-center gap-2 font-medium text-foreground mb-4">
                <Package className="h-5 w-5" />
                Items ({cart.length})
              </h2>

              <div className="space-y-4">
                {cart.map((item, index) => (
                  <motion.div
                    key={item._id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex gap-4 border-b last:border-0 pb-4"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 object-cover bg-gray-100"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-foreground">
                        {item.name}
                      </p>
                      <p className="text-sm text-[#8c8275]">
                        Qty: {item.quantity}
                      </p>
                      <p className="text-sm text-market-muted mt-1">
                        ₹{item.price.toFixed(2)}
                      </p>
                    </div>
                    <div className="font-medium text-foreground">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* SUMMARY */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="rounded-sm border border-[#e6e1d8] bg-white p-4 sm:p-6 lg:sticky lg:top-24">
              <h2 className="flex items-center gap-2 font-medium text-foreground mb-4">
                <ShoppingBag className="h-5 w-5" />
                Order Summary
              </h2>

              <div className="space-y-3 text-sm text-market-muted">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-green-600">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>

                <div className="border-t pt-3 flex justify-between text-lg font-medium text-foreground">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => router.push("/checkout/payment")}
                className="w-full bg-[#605441] text-white py-3 mt-6 flex items-center hover:bg-[#736958] justify-center gap-2 cursor-pointer transition"
              >
                Continue to Payment <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
