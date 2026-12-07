"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useCart } from "../context/CartContext";
import { motion } from "framer-motion";
import { GoogleLogin } from "@react-oauth/google";

const signupFields = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name", required: true },
  { name: "email", label: "Email address", type: "email", autoComplete: "email", required: true },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password", required: true, minLength: 6 },
  { name: "phone", label: "Phone number (optional)", type: "tel", autoComplete: "tel", inputMode: "numeric", pattern: "[6-9][0-9]{9}" },
];

export default function SignupForm() {
  const router = useRouter();
  const { cart, syncCartWithDB, fetchCartFromDB } = useCart();

  const [step, setStep] = useState("signup"); // signup | otp
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "buyer",
  });

  const [otp, setOtp] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /* ================= SEND OTP ================= */
  const sendSignupOtp = async () => {
    setError("");

    if (!formData.name || !formData.email || !formData.password) {
      return setError("Name, email and password are required");
    }

    if (formData.password.length < 6) {
      return setError("Password must be at least 6 characters");
    }

    try {
      setLoading(true);
      await axios.post(
        `${process.env.NEXT_PUBLIC_BACKENDURL}/api/auth/send-otp`,
        formData
      );
      setOtp("");
      setStep("otp");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = (e) => {
    e.preventDefault();
    sendSignupOtp();
  };

  /* ================= VERIFY OTP ================= */
  const handleVerifyOtp = async () => {
    setError("");
    if (!/^\d{6}$/.test(otp)) return setError("Enter the six-digit code");

    try {
      setLoading(true);
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKENDURL}/api/auth/verify-otp`,
        {
          email: formData.email,
          otp,
        }
      );

      localStorage.setItem("token", res.data.token);

      if (cart.length > 0) {
        await syncCartWithDB(cart);
      } else {
        await fetchCartFromDB();
      }

      router.push("/homePage");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  /* ================= GOOGLE OAUTH ================= */
  const handleGoogleSuccess = async (credentialResponse) => {
    setError("");
  
    try {
      setLoading(true);
  
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKENDURL}/api/auth/google-login`,
        {
          credential: credentialResponse.credential,
        }
      );
  
      localStorage.setItem("token", res.data.token);
  
      if (cart.length > 0) {
        await syncCartWithDB(cart);
      } else {
        await fetchCartFromDB();
      }
  
      router.push("/homePage");
    } catch (err) {
      console.error(err);
      setError("Google signup failed");
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="storefront min-h-screen flex items-center justify-center bg-[#f7f5f2] px-4"
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="w-full max-w-5xl bg-white rounded-2xl shadow-md overflow-hidden grid grid-cols-1 md:grid-cols-2"
      >
        {/* ================= LEFT ================= */}
        <div className="px-8 py-10 flex flex-col justify-center">
          <h1 className="market-heading mb-2">
            {step === "signup" ? "Create your account" : "Verify OTP"}
          </h1>

          <p className="text-sm text-[#5b5244] mb-8">
            Buy & sell effortlessly on <b>OpenBazar</b>
          </p>

          {error && step === "signup" && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}

          {/* ================= SIGNUP ================= */}
          {step === "signup" && (
            <>
              <form onSubmit={handleSignup} className="space-y-4">
                {signupFields.map(({ label, ...field }) => (
                  <label key={field.name} className="block text-sm text-foreground">
                    <span className="mb-1.5 block">{label}</span>
                    <input
                      {...field}
                      value={formData[field.name]}
                      onChange={handleChange}
                      className="w-full rounded-full border border-[#cfc6b8] px-5 py-3"
                    />
                  </label>
                ))}

                <label className="flex items-center gap-3 text-sm text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.role === "seller"}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        role: e.target.checked ? "seller" : "buyer",
                      })
                    }
                    className="h-4 w-4 accent-[#8b7a5e]"
                  />
                  I want to sell products on OpenBazar
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#7a6a50] hover:bg-[#8b7a5e] text-white rounded-full py-3 text-sm font-medium transition disabled:opacity-50"
                >
                  {loading ? "Sending OTP..." : "Create Account"}
                </button>
              </form>

              {/* ===== OR ===== */}
              <div className="flex items-center my-6">
                <div className="flex-1 border-t border-[#cfc6b8]" />
                <span className="px-3 text-sm text-[#6b6254]">OR</span>
                <div className="flex-1 border-t border-[#cfc6b8]" />
              </div>

              {/* ===== GOOGLE ===== */}
              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError("Google signup failed")}
                  text="signup_with"
                />
              </div>
            </>
          )}

          {/* ================= OTP ================= */}
          {step === "otp" && (
            <div className="space-y-5">
              <p className="text-sm text-[#5b5244]">
                OTP sent to <b>{formData.email}</b>
              </p>

              <div>
                <label className="block text-sm text-foreground">
                  <span className="mb-1.5 block">Verification code</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "signup-otp-error" : undefined}
                    className="w-full rounded-full border border-[#cfc6b8] px-5 py-3"
                  />
                </label>
                {error && <p id="signup-otp-error" role="alert" className="mt-1.5 text-sm text-red-700">{error}</p>}
              </div>

              <button
                onClick={handleVerifyOtp}
                disabled={loading}
                className="w-full bg-[#8b7a5e] hover:bg-[#7a6a50] text-white rounded-full py-3 text-sm font-medium transition disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
              <button
                type="button"
                onClick={sendSignupOtp}
                disabled={loading}
                className="w-full text-sm text-[#7a6a50] underline disabled:opacity-50"
              >
                Resend code
              </button>
            </div>
          )}

          <p className="text-sm text-center text-[#5b5244] mt-8">
            Already have an account?{" "}
            <button
              onClick={() => router.push("/auth/login")}
              className="text-[#8b7a5e] underline"
            >
              Login
            </button>
          </p>
        </div>

        {/* ================= RIGHT ================= */}
        <motion.div className="hidden md:flex bg-[#f3efe8] items-center justify-center px-10">
          <div className="text-center max-w-sm">
            <h2 className="text-3xl font-bold text-foreground mb-6">
              Welcome to OpenBazar
            </h2>

            <h3 className="text-xl font-semibold text-foreground mb-4">
              Buy & Sell with Confidence
            </h3>

            <p className="text-sm text-[#5b5244]">
              OpenBazar combines the best of online marketplaces and local
              listings. Discover amazing deals or sell items you no longer
              need — all in one trusted platform.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
