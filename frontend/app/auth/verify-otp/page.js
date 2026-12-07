"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { motion } from "framer-motion";

function VerifyOtpContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email");

    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleVerify = async (e) => {
        e.preventDefault();
        setError("");

        if (!/^\d{6}$/.test(otp)) return setError("Enter the six-digit code");

        try {
            setLoading(true);
            // Validate OTP without consuming it
            await axios.post(
                `${process.env.NEXT_PUBLIC_BACKENDURL}/api/auth/verify-reset-otp`,
                { email, otp }
            );

            sessionStorage.setItem("openbazar-password-reset", JSON.stringify({ email, otp }));
            router.push("/auth/reset-password");
        } catch (err) {
            setError(err.response?.data?.message || "Invalid OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setError("");
        try {
            setLoading(true);
            await axios.post(`${process.env.NEXT_PUBLIC_BACKENDURL}/api/auth/forgot-password`, { email });
            setOtp("");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to resend the code");
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div className="storefront min-h-screen flex items-center justify-center bg-[#f7f5f2] px-4 text-foreground">
            <motion.div className="w-full max-w-md bg-white rounded-2xl shadow-md p-8">
                <h1 className="market-heading mb-2 text-center">
                    Verify OTP
                </h1>
                <p className="text-sm text-[#5b5244] mb-8 text-center">
                    Enter the code sent to <b>{email}</b>
                </p>


                <form onSubmit={handleVerify} className="space-y-4">
                    <label className="block text-sm font-medium text-foreground">
                        <span className="mb-1.5 block">Verification code</span>
                        <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            autoComplete="one-time-code"
                            aria-describedby={error ? "account-recovery-error" : undefined}
                            aria-invalid={Boolean(error)}
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                            className="w-full border border-[#cfc6b8] rounded-full px-5 py-3 text-sm
                            text-foreground placeholder:text-[#8a8173] focus:outline-none focus:border-[#8b7a5e] text-center tracking-widest text-lg"
                        />
                    </label>
                    {error && <p id="account-recovery-error" role="alert" className="text-sm text-red-700">{error}</p>}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#8b7a5e] text-white rounded-full py-3 hover:bg-[#7a6a50]"
                    >
                        {loading ? "Verifying..." : "Verify OTP"}
                    </button>
                </form>
                <div className="mt-6 text-center">
                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={loading}
                        className="mr-4 text-sm text-[#8b7a5e] underline disabled:opacity-50"
                    >
                        Resend code
                    </button>
                    <button
                        onClick={() => router.push("/auth/forgot-password")}
                        className="text-sm text-[#8b7a5e] underline"
                    >
                        Change Email
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}

export default function VerifyOtpPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#f7f5f2]">Loading...</div>}>
            <VerifyOtpContent />
        </Suspense>
    );
}
