"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AuthLayout from "../components/layouts/AuthLayout";
import { Input } from "../components/ui";
import {
  BuildingIcon,
  MailIcon,
  LockIcon,
  KeyRoundIcon,
  CheckCircle2,
  CheckCircle,
  Clock,
} from "lucide-react";
import { Checkbox } from "../components/ui/form/Checkbox";
import { Button } from "../components/ui";
import Logo from "../components/common/Logo";

export default function SignupPage() {
  const [step, setStep] = useState<"signup" | "verify" | "success">("signup");

  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [checkboxChecked, setCheckboxChecked] = useState(false);

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [resendTimer, setResendTimer] = useState(0);
  const [isResending, setIsResending] = useState(false);

  const useFakeAPI = true; // ✅ switch to false for real backend

  // Countdown effect for resend cooldown
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!companyName.trim()) newErrors.companyName = "Company name is required.";
    if (!email.trim()) newErrors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      newErrors.email = "Enter a valid email.";
    else if (/@(gmail|yahoo|outlook|hotmail)\.com$/i.test(email))
      newErrors.email = "Please use a company (work) email address.";

    if (!password.trim()) newErrors.password = "Password is required.";
    else if (password.length < 6)
      newErrors.password = "Password must be at least 6 characters.";

    if (!confirmPassword.trim())
      newErrors.confirmPassword = "Please confirm your password.";
    else if (password !== confirmPassword)
      newErrors.confirmPassword = "Passwords do not match.";

    if (!checkboxChecked)
      newErrors.checkbox = "You must accept Terms and Privacy Policy.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (useFakeAPI) {
        console.log("📩 Sending OTP (Test Mode) to:", email);
        setTimeout(() => {
          setStep("verify");
          setResendTimer(30);
        }, 1000);
      } else {
        const res = await fetch("/api/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ companyName, email, password }),
        });

        if (!res.ok) throw new Error("Signup failed.");
        setStep("verify");
        setResendTimer(30);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim() || otp.length !== 6 || !/^\d{6}$/.test(otp)) {
      setErrors({ otp: "Enter a valid 6-digit OTP." });
      return;
    }

    if (useFakeAPI) {
      console.log("✅ OTP Verified (Test Mode):", otp);
      setTimeout(() => setStep("success"), 1000);
    } else {
      const res = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      if (res.ok) setStep("success");
      else setErrors({ otp: "Invalid OTP. Please try again." });
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0 || isResending) return;
    setIsResending(true);
    setErrors({});

    try {
      if (useFakeAPI) {
        console.log("🔁 Resending OTP (Test Mode) to:", email);
        setTimeout(() => {
          setIsResending(false);
          setResendTimer(30);
        }, 1000);
      } else {
        const res = await fetch("/api/resend-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });

        if (res.ok) {
          setIsResending(false);
          setResendTimer(30);
        } else {
          setIsResending(false);
          setErrors({ otp: "Failed to resend OTP. Try again later." });
        }
      }
    } catch (err) {
      console.error(err);
      setIsResending(false);
    }
  };

  return (
    <AuthLayout title="Emfixx | Create an Account">
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-full max-w-md p-2 bg-white">
          {/* ✅ Logo now simplified */}
                <div className="relative z-10 flex items-center justify-center mb-6 text-center lg:hidden">
                  <Logo logo="EMFIXX" companyName="Emfixx" />
                </div>
          {step === "signup" && (
            <>
              <h4 className="mb-6 font-semibold text-center cus-text-primary">
                Sign Up
              </h4>
              <h6 className="mb-6 text-center text-gray-600">
                Sign up with your company email to get started
              </h6>

              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <Input
                  type="text"
                  label="Company Name"
                  icon={<BuildingIcon />}
                  placeholder="Enter your Company Name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  error={errors.companyName}
                />

                <Input
                  type="email"
                  label="Company Email Address"
                  icon={<MailIcon />}
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={errors.email}
                />

                <Input
                  type="password"
                  label="Password"
                  icon={<LockIcon />}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                />

                <Input
                  type="password"
                  label="Confirm Password"
                  icon={<LockIcon />}
                  placeholder="Enter password again"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  icon2={
                    password && password === confirmPassword ? (
                      <CheckCircle2 className="text-green-500" />
                    ) : null
                  }
                  error={errors.confirmPassword}
                />

                <div className="flex items-center justify-center gap-2 mt-6 mb-0 text-sm text-gray-600">
                  <Checkbox
                    checked={checkboxChecked}
                    onChange={() => setCheckboxChecked(!checkboxChecked)}
                  />
                  <p>
                    Accept{" "}
                    <Link href="/terms" className="underline">
                      Terms
                    </Link>{" "}
                    &{" "}
                    <Link href="/privacy" className="underline">
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </div>
                {errors.checkbox && (
                  <p className="text-sm text-center text-red-500">
                    {errors.checkbox}
                  </p>
                )}

                <Button
                  type="submit"
                  className="h-[50px] mt-4 w-full px-4 py-2 text-white bg-[#00104c] hover:bg-[#00104c]/90 transition rounded-3xl"
                >
                  Sign Up
                </Button>
              </form>

              <p className="mt-4 text-center text-gray-500">
                Already have an account?{" "}
                <Link
                  href="/"
                  className="font-bold cus-text-primary hover:underline"
                >
                  Log in
                </Link>
              </p>
            </>
          )}

          {step === "verify" && (
            <>
              <KeyRoundIcon className="w-16 h-16 mx-auto mb-4 text-gray-500" />
              <h4 className="mb-4 font-semibold text-center cus-text-primary">
                Verify Your Email
              </h4>
              <p className="mb-6 text-center text-gray-500">
                Enter the 6-digit OTP sent to <strong>{email}</strong>
              </p>

              <form onSubmit={handleVerify} className="space-y-4">
                <Input
                  type="text"
                  label="Enter OTP"
                  placeholder="6-digit code"
                  value={otp}
                  maxLength={6}
                  icon={<KeyRoundIcon />}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  error={errors.otp}
                />

                <Button
                  type="submit"
                  className="h-[50px] w-full bg-[#00104c] text-white rounded-3xl"
                >
                  Verify Email
                </Button>
              </form>

              <div className="mt-6 text-sm text-center text-gray-500">
                {resendTimer > 0 ? (
                  <div className="flex items-center justify-center gap-2 text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span>Resend available in {resendTimer}s</span>
                  </div>
                ) : (
                  <button
                    onClick={handleResendOtp}
                    disabled={isResending}
                    className={`font-semibold cus-text-primary hover:underline ${
                      isResending ? "opacity-50" : ""
                    }`}
                  >
                    {isResending ? "Resending..." : "Resend OTP"}
                  </button>
                )}
              </div>
            </>
          )}

          {step === "success" && (
            <div className="py-10 text-center">
              <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
              <h4 className="mb-2 font-semibold text-gray-800">
                Email Verified Successfully!
              </h4>
              <p className="mb-6 text-gray-500">
                Your account has been created and verified.
              </p>
              <Link
                href="/dashboard"
                className="inline-block w-full py-3 rounded-3xl text-white bg-[#00104c] hover:bg-[#00104c]/90"
              >
                Go to Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </AuthLayout>
  );
}
