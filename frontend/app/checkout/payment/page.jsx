"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useCart } from "../../../app/context/CartContext";
import { Loader2, Banknote, CreditCard } from "lucide-react";
import { motion } from "framer-motion";
import { CheckoutSteps } from "../../components/CheckoutSteps";

export default function CheckoutPayment() {
  const router = useRouter();
  const { cart, getTotalPrice, clearCart } = useCart();

  const [loading, setLoading] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState("COD");
  const [error, setError] = useState("");

  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  const formatCardNumber = (value) => {
    const v = value.replace(/\D/g, "").substring(0, 16);
    const parts = v.match(/.{1,4}/g);
    return parts ? parts.join(" ") : "";
  };

  useEffect(() => {
    if (cart.length === 0) {
      router.push("/homePage");
      return;
    }

    const address = sessionStorage.getItem("shippingAddress");
    if (!address) {
      router.push("/checkout/address");
      return;
    }

    const role = localStorage.getItem("role");
    if (role && role !== "buyer") {
      router.push("/homePage");
    }
  }, []);

  const handleRazorpayPayment = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/auth/login");
        return;
      }

      const shippingAddress = JSON.parse(
        sessionStorage.getItem("shippingAddress")
      );

      if (!shippingAddress) {
        setError("Shipping address missing");
        return;
      }

      const items = cart.map((item) => ({
        product: item._id,
        quantity: item.quantity,
        price: item.price,
      }));

      const totalAmount = getTotalPrice();

      // Create Razorpay order
      const orderRes = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKENDURL}/api/payment/create-order`,
        {
          items,
          shippingAddress,
          totalAmount,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const { orderId, amount, currency, keyId } = orderRes.data;

      if (!keyId) {
        setError("Razorpay is not configured. Please add RAZORPAY_KEY_ID in environment variables.");
        setLoading(false);
        return;
      }

      // Initialize Razorpay
      const options = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: "OpenBazar",
        description: "Order Payment",
        order_id: orderId,
        handler: async function (response) {
          try {
            // Verify payment
            const verifyRes = await axios.post(
              `${process.env.NEXT_PUBLIC_BACKENDURL}/api/payment/verify`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                items,
                shippingAddress,
                totalAmount,
              },
              {
                headers: { Authorization: `Bearer ${token}` },
              }
            );

            clearCart();
            sessionStorage.removeItem("shippingAddress");
            router.push(`/checkout/success?orderId=${verifyRes.data.orderId}`);
          } catch (err) {
            setError(
              err.response?.data?.message || "Payment verification failed"
            );
            setLoading(false);
          }
        },
        prefill: {
          name: shippingAddress.fullName,
          email: "",
          contact: shippingAddress.phone,
        },
        theme: {
          color: "#605441",
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to initiate payment"
      );
      setLoading(false);
    }
  };

  const handleCODOrder = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/auth/login");
        return;
      }

      const shippingAddress = JSON.parse(
        sessionStorage.getItem("shippingAddress")
      );

      if (!shippingAddress) {
        setError("Shipping address missing");
        return;
      }

      const items = cart.map((item) => ({
        product: item._id,
        quantity: item.quantity,
        price: item.price,
      }));

      const totalAmount = getTotalPrice();

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKENDURL}/api/orders`,
        {
          items,
          shippingAddress,
          totalAmount,
          paymentMethod: "COD",
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      clearCart();
      sessionStorage.removeItem("shippingAddress");

      router.push(`/checkout/success?orderId=${res.data._id}`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to place order"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCardOrder = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/auth/login");
        return;
      }

      if (!cardNumber || cardNumber.length < 19) {
        setError("Please enter a valid 16-digit card number");
        setLoading(false);
        return;
      }
      if (!cardExpiry || cardExpiry.length < 5 || !cardCvv) {
        setError("Please enter valid expiry date and CVV");
        setLoading(false);
        return;
      }

      const shippingAddress = JSON.parse(
        sessionStorage.getItem("shippingAddress")
      );

      if (!shippingAddress) {
        setError("Shipping address missing");
        return;
      }

      const items = cart.map((item) => ({
        product: item._id,
        quantity: item.quantity,
        price: item.price,
      }));

      const totalAmount = getTotalPrice();

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKENDURL}/api/orders`,
        {
          items,
          shippingAddress,
          totalAmount,
          paymentMethod: "Card",
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      clearCart();
      sessionStorage.removeItem("shippingAddress");

      router.push(`/checkout/success?orderId=${res.data._id}`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to place order"
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceOrder = () => {
    if (selectedMethod === "Razorpay") {
      handleRazorpayPayment();
    } else if (selectedMethod === "Card") {
      handleCardOrder();
    } else {
      handleCODOrder();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-[#f7f5f2] py-12 px-4"
    >
      <div className="max-w-2xl mx-auto">
        <CheckoutSteps current="Payment" />

        <button
          onClick={() => router.push("/checkout/review")}
          className="text-market-muted hover:underline mb-6 cursor-pointer"
        >
          ← Back to Review
        </button>

        <h1 className="market-heading mb-6">
          Payment Method
        </h1>

        {error && (
          <p className="text-sm text-red-600 mb-4">{error}</p>
        )}

        {/* Payment Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-white border border-gray-200 p-6 mb-8"
        >
          <div className="space-y-4">
            {/* COD */}
            <PaymentOption
              active={selectedMethod === "COD"}
              onClick={() => setSelectedMethod("COD")}
              icon={<Banknote className="h-6 w-6 text-market-muted" />}
              title="Cash on Delivery"
              subtitle="Pay when you receive your order"
            />

            {/* Credit/Debit Card */}
            <div className="border border-gray-200">
              <PaymentOption
                active={selectedMethod === "Card"}
                onClick={() => setSelectedMethod("Card")}
                icon={<CreditCard className="h-6 w-6 text-market-muted" />}
                title="Credit / Debit Card"
                subtitle="Pay directly with your card"
              />
              {selectedMethod === "Card" && (
                <div className="p-4 bg-[#f7f5f2] border-t border-gray-200 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-market-muted mb-1">
                      Card Number
                    </label>
                    <input
                      type="text"
                      placeholder="0000 0000 0000 0000"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      className="w-full border border-gray-300 p-3 focus:outline-none focus:ring-1 focus:ring-[#605441]"
                      maxLength={19}
                    />
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-market-muted mb-1">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "").substring(0, 4);
                          const formatted = val.length > 2 ? `${val.substring(0, 2)}/${val.substring(2)}` : val;
                          setCardExpiry(formatted);
                        }}
                        className="w-full border border-gray-300 p-3 focus:outline-none focus:ring-1 focus:ring-[#605441]"
                        maxLength={5}
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-market-muted mb-1">
                        CVV
                      </label>
                      <input
                        type="password"
                        placeholder="•••"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").substring(0, 4))}
                        className="w-full border border-gray-300 p-3 focus:outline-none focus:ring-1 focus:ring-[#605441]"
                        maxLength={4}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Razorpay (UPI, Cards, Wallets) */}
            <PaymentOption
              active={selectedMethod === "Razorpay"}
              onClick={() => setSelectedMethod("Razorpay")}
              icon={<CreditCard className="h-6 w-6 text-market-muted" />}
              title="Online Payment (UPI / Card / Wallet)"
              subtitle="Pay securely via Razorpay"
            />
          </div>
        </motion.div>

        {/* CTA */}
        <button
          onClick={handlePlaceOrder}
          disabled={loading}
          className="w-full text-white bg-[#605441] py-4 text-lg font-medium hover:bg-[#736958] cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              {selectedMethod === "Razorpay" ? "Opening payment..." : "Placing order..."}
            </span>
          ) : (
            `Place Order ₹${getTotalPrice().toFixed(2)}`
          )}
        </button>
      </div>
    </motion.div>
  );
}

function PaymentOption({ active, onClick, icon, title, subtitle }) {
  return (
    <div
      onClick={onClick}
      className={`border p-4 flex items-center gap-4 cursor-pointer transition
      ${active ? "border-[#6f6451] bg-[#f7f5f2]" : "hover:border-[#8c8275]"}`}
    >
      {icon}
      <div>
        <p className="font-medium text-foreground">{title}</p>
        <p className="text-sm text-market-muted">{subtitle}</p>
      </div>
    </div>
  );
}
