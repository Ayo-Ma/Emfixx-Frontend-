"use client";

import { useState, useEffect } from "react";
import { MailIcon, LockIcon, CheckCircle, Clock } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import AuthLayout from "app/components/layouts/AuthLayout";
import Logo from "app/components/common/Logo";
import { Button, Input } from "app/components/ui";


export default function ResetPasswordPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // -------------------------------
  // ⚙️ Hybrid Config
  // -------------------------------
  const TEST_MODE = false;
  const API_BASE = process.env.NEXT_PUBLIC_API_BASEURL;

  // -------------------------------
  // 🔤 State
  // -------------------------------
  const [step, setStep] = useState<number>(1);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState(""); // ← NEW
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [processingVerify, setProcessingVerify] = useState(false); // ← NEW
  const [message, setMessage] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const [errors, setErrors] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  // -------------------------------
  // 🧩 Live Validation
  // -------------------------------
  useEffect(() => {
    const newErrors = { email: "", password: "", confirmPassword: "" };

    if (email && !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
      newErrors.email = "Enter a valid email address";

    if (password && password.length < 8)
      newErrors.password = "Password must be at least 8 characters";

    if (confirmPassword && confirmPassword !== password)
      newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
  }, [email, password, confirmPassword]);

  // -------------------------------
  // Auto-detect token + email from URL
  // -------------------------------
  useEffect(() => {
     setStep(0);
    const qEmail = searchParams.get("email");
    const qToken = searchParams.get("code");

    if (qEmail) {setEmail(qEmail)} else {setStep(1);}
    if (qToken) {
      setToken(qToken);
      setStep(3);
      // setProcessingVerify(true);
    }else {setStep(1);}
  }, [searchParams]);

  // -------------------------------
  // Timer
  // -------------------------------
  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  // -------------------------------
  // Step 1 ➜ Send Reset Link
  // -------------------------------
  const handleSendEmail = async (isResend = false) => {
    if (errors.email || !email) return;
    setLoading(true);
    setMessage("");

    if (TEST_MODE) {
      setTimeout(() => {
        setMessage(
          isResend ? "Reset link resent successfully." : "Reset link sent to your email."
        );
        setStep(2);
        setResendTimer(30);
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
  // Step 2 ➜ Resend Link
  // -------------------------------
  const handleResendLink = async () => {
    if (!email) return;
    setIsResending(true);

    await handleSendEmail(true);

    setIsResending(false);
  };

  // -------------------------------
  // Step 3 ➜ Reset Password
  // -------------------------------
  const handleResetPassword = async () => {
    if (errors.password || errors.confirmPassword || !password || !confirmPassword)
      return setMessage("Please fix the errors above.");

    setLoading(true);

    if (TEST_MODE) {
      setTimeout(() => {
        setStep(4);
        setLoading(false);
      }, 900);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, newPassword: password }),
      });

      const data = await res.json();

      if (res.ok) {
        setStep(4);
      } else {
        setMessage(data.error || "Password reset failed.");
      }
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // UI ------------------------------------------------------
  return (
    <AuthLayout title="Emfixx | Reset Password">
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-full max-w-md p-4 bg-white">
          {/* Logo */}
          <div className="relative z-10 flex items-center justify-center mb-6 text-center lg:hidden">
            <Logo logo="EMFIXX" companyName="Emfixx" />
          </div>

          {(step === 1 || step === 3) && (
            <h4 className="mb-6 font-semibold text-center cus-text-primary">
              Reset Password
            </h4>
          )}

          {/* Success Screen */}
          {step === 4 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CheckCircle className="w-16 h-16 mb-4 text-green-500" />
              <h4 className="mb-2 text-xl font-semibold text-gray-800">
                Password Reset Successful
              </h4>
              <p className="mb-6 text-gray-600">
                Your password has been updated successfully. You can now log in with your new credentials.
              </p>
              <Button
                className="h-[50px] mt-4 w-full px-4 py-2 text-white bg-[#00104c] hover:bg-[#00104c]/90 transition rounded-3xl"
                onClick={() => router.push("/auth/login")}
              >
                Go to Login
              </Button>
            </div>
          ) : (
            <>
              
              {/* Loader while verifying token */}
              {processingVerify && (
                <div className="mb-6 text-center text-gray-500">Verifying reset link...</div>
              )}

              {/* Step 1: Email */}
              {!processingVerify && step === 1 && (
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
                    className="h-[50px] mt-4 w-full px-4 py-2 text-white bg-[#00104c] hover:bg-[#00104c]/90 transition rounded-3xl"
                    onClick={() => handleSendEmail(false)}
                    disabled={loading || !!errors.email || !email}
                  >
                    {loading ? "Sending..." : "Send Link"}
                  </Button>
                </>
              )}

              {/* Step 2: Check Email */}
              {!processingVerify && step === 2 && (
                <>
                  <MailIcon className="w-16 h-16 mx-auto mb-4 text-gray-500" />
                  <h4 className="mb-4 font-semibold text-center cus-text-primary">
                    Check Your Email
                  </h4>
                  <p className="mb-6 text-center text-gray-500">
                    We’ve sent a reset link to <strong>{email}</strong>.
                    <br />
                    Click the link in your email to continue.
                  </p>

                  <div className="mt-6 text-sm text-center text-gray-500">
                    {resendTimer > 0 ? (
                      <div className="flex items-center justify-center gap-2 text-gray-400">
                        <Clock className="w-4 h-4" />
                        <span>Resend available in {resendTimer}s</span>
                      </div>
                    ) : (
                      <button
                        onClick={handleResendLink}
                        className={`font-semibold cus-text-primary hover:underline ${
                          isResending ? "opacity-50" : ""
                        }`}
                        disabled={isResending}
                      >
                        {isResending ? "Resending..." : "Resend Link"}
                      </button>
                    )}
                  </div>
                </>
              )}

              {/* Step 3: Reset Password */}
              {!processingVerify && step === 3 && (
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
                    value={confirmPassword}
                    error={errors.confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <Button
                    className="h-[50px] mt-4 w-full px-4 py-2 text-white bg-[#00104c] hover:bg-[#00104c]/90 transition rounded-3xl"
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

              {/* {step !== 1 && !processingVerify && (
                <div className="mt-4 text-sm text-center text-gray-600">
                  <button onClick={handleStartOver} className="text-gray-500 underline">
                    Start over
                  </button>
                </div>
              )} */}
            </>
          )}
        </div>
      </div>
    </AuthLayout>
  );
}
