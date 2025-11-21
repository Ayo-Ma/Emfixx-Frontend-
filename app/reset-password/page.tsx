"use client";

import { useState, useEffect } from "react";
import { Input, Button } from "../components/ui";
import AuthLayout from "../components/layouts/AuthLayout";
import { MailIcon, LockIcon, CheckCircle2, CheckCircle, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import Logo from "../components/common/Logo";

export default function ResetPasswordPage() {
  const router = useRouter();

  // -------------------------------
  // ⚙️ Hybrid Config
  // -------------------------------
  const TEST_MODE = false; // 🔧 Switch to false for real API
  const API_BASE = process.env.NEXT_PUBLIC_API_BASEURL;

  // -------------------------------
  // 🔤 State
  // -------------------------------
  const [step, setStep] = useState<number>(1);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  // OTP Resend Timer
  const [resendTimer, setResendTimer] = useState(0);

  // -------------------------------
  // 🧩 Live Validation
  // -------------------------------
  useEffect(() => {
    const newErrors = { email: "", password: "", confirmPassword: "" };

    if (email && !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
      newErrors.email = "Enter a valid email address";

    if (password && password.length < 6)
      newErrors.password = "Password must be at least 6 characters";

    if (confirmPassword && confirmPassword !== password)
      newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
  }, [email, password, confirmPassword]);

  // -------------------------------
  // 🕒 OTP Resend Countdown
  // -------------------------------
  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  // -------------------------------
  // Step 1: Send Reset OTP
  // -------------------------------
  const handleSendEmail = async (isResend = false) => {
    if (errors.email || !email) return;
    setLoading(true);
    setMessage("");

    if (TEST_MODE) {
      setTimeout(() => {
        setMessage(isResend ? "OTP resent successfully (123456)." : "OTP sent to your email (123456).");
        setStep(2);
        setResendTimer(30); // 30s cooldown
        setLoading(false);
      }, 800);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (res.ok) {
        setMessage(data.message || "Verification link has been sent to your email.");
        setStep(2);
        setResendTimer(30);
      } else setMessage(data.error || "Failed to send verification link.");
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------
  // Step 2: Verify OTP
  // -------------------------------
  const handleVerifyToken = async () => {
    if (!token) return;
    setLoading(true);
    setMessage("");

    if (TEST_MODE) {
      setTimeout(() => {
        if (token === "123456") {
          setMessage("OTP verified successfully.");
          setStep(3);
        } else setMessage("Invalid OTP code.");
        setLoading(false);
      }, 800);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/verify-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token }),
      });
      const data = await res.json();

      if (res.ok) {
        setStep(3);
        setMessage(data.message || "OTP verified successfully.");
      } else setMessage(data.error || "Invalid OTP.");
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------
  // Step 3: Reset Password
  // -------------------------------
  const handleResetPassword = async () => {
    if (errors.password || errors.confirmPassword || !password || !confirmPassword)
      return setMessage("Please fix the errors above.");

    setLoading(true);
    setMessage("");

    if (TEST_MODE) {
      setTimeout(() => {
        setStep(4);
        setLoading(false);
      }, 1000);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, token }),
      });
      const data = await res.json();

      if (res.ok) setStep(4);
      else setMessage(data.error || "Password reset failed.");
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------
  // Step: Start Over
  // -------------------------------
  const handleStartOver = () => {
    setStep(1);
    setEmail("");
    setToken("");
    setPassword("");
    setConfirmPassword("");
    setMessage("");
    setErrors({ email: "", password: "", confirmPassword: "" });
    setResendTimer(0);
  };

  // -------------------------------
  // UI
  // -------------------------------
  return (
    <AuthLayout title="Emfixx | Reset Password">
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-full max-w-md p-4 bg-white">
          {/* ✅ Logo */}
          <div className="relative z-10 flex items-center justify-center mb-6 text-center lg:hidden">
            <Logo logo="EMFIXX" companyName="Emfixx" />
          </div>

          {/* Hide header on success */}
          {step !== 4 && (
            <h4 className="mb-6 font-semibold text-center cus-text-primary">
              Reset Password
            </h4>
          )}

          {/* ✅ Success Screen */}
          {step === 4 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CheckCircle className="w-16 h-16 mb-4 text-green-500" />
              <h4 className="mb-2 text-xl font-semibold text-gray-800">
                Password Reset Successful
              </h4>
              <p className="mb-6 text-gray-600">
                Your password has been updated successfully. You can now log in with your new credentials.
              </p>
              <Button className="w-full h-[50px] " onClick={() => router.push("/")}>
                Go to Login
              </Button>
            </div>
          ) : (
            <>
              {/* Hide message on step 4 */}
              {message && step !== 4 && (
                <div className="p-3 mb-4 text-sm text-center text-gray-700 bg-gray-100 rounded-lg">
                  {message}
                </div>
              )}

              {/* Step 1: Enter Email */}
              {step === 1 && (
                <>
                  <Input
                    type="email"
                    icon={<MailIcon />}
                    label="Email Address"
                    placeholder="Enter your email"
                    value={email}
                    error={errors.email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Button
                    className="w-full h-[50px] mt-6"
                    onClick={() => handleSendEmail(false)}
                    disabled={loading || !!errors.email || !email}
                  >
                    {loading ? "Sending..." : "Send OTP"}
                  </Button>
                </>
              )}

              {/* Step 2: Enter OTP */}
              {step === 2 && (
                <>
                  <Input
                    type="text"
                    label="OTP Code"
                    placeholder="Enter verification code"
                    icon={<LockIcon />}
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                  />
                  <Button
                    className="w-full h-[50px] mt-6"
                    onClick={handleVerifyToken}
                    disabled={loading || !token}
                  >
                    {loading ? "Verifying..." : "Verify OTP"}
                  </Button>

                  {/* Resend OTP */}
                  <div className="mt-4 text-center">
                    {resendTimer > 0 ? (
                      <p className="text-sm text-gray-500">
                        You can resend OTP in <span className="font-semibold">{resendTimer}s</span>
                      </p>
                    ) : (
                      <button
                        onClick={() => handleSendEmail(true)}
                        disabled={loading}
                        className="flex items-center justify-center w-full gap-1 mt-2 text-gray-600 hover:underline"
                      >
                        <RefreshCw size={16} />
                        Resend OTP
                      </button>
                    )}
                  </div>
                </>
              )}

              {/* Step 3: Reset Password */}
              {step === 3 && (
                <div className="flex flex-col gap-6">
                  <Input
                    type="password"
                    label="New Password"
                    icon={<LockIcon />}
                    placeholder="Enter new password"
                    value={password}
                    error={errors.password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <Input
                    type="password"
                    label="Confirm Password"
                    placeholder="Confirm new password"
                    icon={<LockIcon />}
                    icon2={
                      password &&
                      password === confirmPassword && (
                        <CheckCircle2 className="text-green-500" />
                      )
                    }
                    value={confirmPassword}
                    error={errors.confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <Button
                    className="w-full h-[50px] mt-6"
                    onClick={handleResetPassword}
                    disabled={
                      loading ||
                      !!errors.password ||
                      !!errors.confirmPassword ||
                      !password ||
                      !confirmPassword
                    }
                  >
                    {loading ? "Resetting..." : "Reset Password"}
                  </Button>
                </div>
              )}

              {/* Start Over */}
              {step !== 1 && (
                <div className="mt-4 text-sm text-center text-gray-600">
                  <button
                    onClick={handleStartOver}
                    className="text-gray-500 underline"
                  >
                    Start over
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </AuthLayout>
  );
}
