"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { motion } from "framer-motion";

export default function ForgotPasswordPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!email) return setError("Email is required");

        try {
            setLoading(true);
            await axios.post(
                `${process.env.NEXT_PUBLIC_BACKENDURL}/api/auth/forgot-password`,
                { email }
            );
            // Redirect to verification page
            router.push(`/auth/verify-otp?email=${encodeURIComponent(email)}`);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to send OTP");
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div className="storefront min-h-screen flex items-center justify-center bg-[#f7f5f2] px-4 text-foreground">
            <motion.div className="w-full max-w-md bg-white rounded-2xl shadow-md p-8">
                <h1 className="market-heading mb-2 text-center">
                    Forgot Password
                </h1>
                <p className="text-sm text-[#5b5244] mb-8 text-center">
                    Enter your email to receive a password reset OTP.
                </p>


                <form onSubmit={handleSubmit} className="space-y-4">
                    <label className="block text-sm font-medium text-foreground">
                        <span className="mb-1.5 block">Email address</span>
                        <input
                            type="email"
                            autoComplete="email"
                            aria-describedby={error ? "account-recovery-error" : undefined}
                            aria-invalid={Boolean(error)}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full border border-[#cfc6b8] rounded-full px-5 py-3 text-sm
                            text-foreground placeholder:text-[#8a8173] focus:outline-none focus:border-[#8b7a5e]"
                        />
                    </label>
                    {error && <p id="account-recovery-error" role="alert" className="text-sm text-red-700">{error}</p>}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#8b7a5e] text-white rounded-full py-3 hover:bg-[#7a6a50]"
                    >
                        {loading ? "Sending OTP..." : "Send OTP"}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <button
                        onClick={() => router.push("/auth/login")}
                        className="text-sm text-[#8b7a5e] underline"
                    >
                        &larr; Back to Login
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}
