"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { motion } from "framer-motion";

function ResetPasswordContent() {
    const router = useRouter();
    const [resetRequest, setResetRequest] = useState(null);
    useEffect(() => {
        const saved = sessionStorage.getItem("openbazar-password-reset");
        if (saved) {
            try {
                setResetRequest(JSON.parse(saved));
            } catch {
                sessionStorage.removeItem("openbazar-password-reset");
            }
        }
    }, []);

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleReset = async (e) => {
        e.preventDefault();
        setError("");

        if (!password || !confirmPassword) return setError("All fields are required");
        if (!resetRequest?.email || !resetRequest?.otp) return setError("Request a new code to reset your password");
        if (password !== confirmPassword) return setError("Passwords do not match");
        if (password.length < 6) return setError("Password must be at least 6 characters");

        try {
            setLoading(true);
            await axios.post(
                `${process.env.NEXT_PUBLIC_BACKENDURL}/api/auth/reset-password`,
                {
                    email: resetRequest.email,
                    otp: resetRequest.otp,
                    newPassword: password,
                }
            );

            sessionStorage.removeItem("openbazar-password-reset");
            router.push("/auth/login");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to reset password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div className="storefront min-h-screen flex items-center justify-center bg-[#f7f5f2] px-4 text-foreground">
            <motion.div className="w-full max-w-md bg-white rounded-2xl shadow-md p-8">
                <h1 className="market-heading mb-2 text-center">
                    Set New Password
                </h1>
                <p className="text-sm text-[#5b5244] mb-8 text-center">
                    Choose a strong password (minimum 6 characters)
                </p>


                <form onSubmit={handleReset} className="space-y-4">
                    <label className="block text-sm font-medium text-foreground">
                        <span className="mb-1.5 block">New password</span>
                        <input
                            type="password"
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full border border-[#cfc6b8] rounded-full px-5 py-3 text-sm
                            text-foreground placeholder:text-[#8a8173] focus:outline-none focus:border-[#8b7a5e]"
                        />
                    </label>
                    <label className="block text-sm font-medium text-foreground">
                        <span className="mb-1.5 block">Confirm new password</span>
                        <input
                            type="password"
                            autoComplete="new-password"
                            aria-describedby={error ? "account-recovery-error" : undefined}
                            aria-invalid={Boolean(error)}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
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
                        {loading ? "Resetting..." : "Reset My Password"}
                    </button>
                </form>
            </motion.div>
        </motion.div>
    );
}

export default ResetPasswordContent;
