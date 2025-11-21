"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AuthLayout from "../components/layouts/AuthLayout";
import { Input } from "../components/ui";
import {
  BuildingIcon,
  MailIcon,
  LockIcon,
  CheckCircle2,
  CheckCircle,
  Clock,
} from "lucide-react";
import { Checkbox } from "../components/ui/form/Checkbox";
import { Button } from "../components/ui";
import Logo from "../components/common/Logo";
import RedirectIfAuthenticated from "app/components/auth/RedirectIfAuthenticated";

export default function SignupPage() {
  const [step, setStep] = useState<"signup" | "verify" | "success" | "error">("signup");

  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [checkboxChecked, setCheckboxChecked] = useState(false);

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [resendTimer, setResendTimer] = useState(0);
  const [isResending, setIsResending] = useState(false);
  // const [message, setMessage] = useState("Verifying your email...");

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASEURL;


const searchParams = useSearchParams();
// const [verifying, setVerifying] = useState(false);
// const [verifyMessage, setVerifyMessage] = useState("");

// ✅ Auto verify if link contains ?email=...&code=...
useEffect(() => {
  const emailParam = searchParams.get("email");
  const codeParam = searchParams.get("code");

  if (emailParam && codeParam) {
    // setVerifying(true);

    // ✅ Encode params to avoid issues with +, /, or = in the code
    const encodedEmail = encodeURIComponent(emailParam);
    const encodedCode = encodeURIComponent(codeParam);

    const verifyUrl = `${API_BASE_URL}/api/v1/auth/confirm-email?email=${encodedEmail}&code=${encodedCode}`;

    // ✅ Log encoded verification URL for debugging
    console.log("🔍 verifyUrl:", verifyUrl);

    fetch(verifyUrl, { method: "GET" })
      .then(async (res) => {
        if (res.ok) {
          setStep("success");
          // setVerifyMessage("Your email has been successfully verified!");
        } else {
          // const err = await res.text();
          setStep("error");
          // setVerifyMessage(err || "Verification failed. Please try again.");
        }
      })
      .catch(() => {
        setStep("error");
        // setVerifyMessage("Network error. Please try again.");
      })
      .finally(() => {
        // setVerifying(false);
      });
  }
}, [searchParams]);


  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!companyName.trim()) newErrors.companyName = "Company name is required.";

    if (!email.trim()) newErrors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      newErrors.email = "Enter a valid email.";
    else if (/@(gmail|yahoo|outlook|hotmail)\.com$/i.test(email))
      newErrors.email = "Please use a company (work) email address.";

    if (!password.trim()) {
      newErrors.password = "Password is required.";
    } else {
      const passwordRegex =
        /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>/?]).{8,}$/;
      if (!passwordRegex.test(password)) {
        newErrors.password =
          "Password must be at least 8 in length, include an uppercase letter (A - Z), a number (0 - 9), and a special character.";
      }
    }

    if (!confirmPassword.trim())
      newErrors.confirmPassword = "Please confirm your password.";
    else if (password !== confirmPassword)
      newErrors.confirmPassword = "Passwords do not match.";

    if (!checkboxChecked)
      newErrors.checkbox = "You must accept Terms and Privacy Policy.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // const handleSignupSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (!validateForm()) return;

  //   try {
  //     const res = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ companyName, email, password }),
  //     });

  //     if (!res.ok) throw new Error("Signup failed.");
  //     setStep("verify");
  //     setResendTimer(30);
  //   } catch (err) {
  //     console.error(err);
  //   }
  // };

const handleSignupSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!validateForm()) return;

  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companyName, email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      // 🧠 Build new error map to align with frontend field names
      const backendErrors: { [key: string]: string } = {};

      if (data?.detail) {
        for (const key in data.detail) {
          // Backend might use userName while frontend uses companyName or email
          const message = data.detail[key].join(" ");

          if (key.toLowerCase().includes("email"))
            backendErrors.email = message;
          else if (key.toLowerCase().includes("username"))
            backendErrors.companyName = message;
          else backendErrors[key] = message;
        }
      } else if (data?.error) {
        backendErrors.general = data.error;
      }

      setErrors(backendErrors); // 👈 This updates the same validation object
      return;
    }

    // ✅ Success
    setStep("verify");
    setResendTimer(30);
    setErrors({}); // clear errors on success
  } catch (err) {
    console.error("Network or server error:", err);
    setErrors({ general: "An unexpected error occurred. Please try again." });
  }
};




  const handleResendLink = async () => {
    if (resendTimer > 0 || isResending) return;
    setIsResending(true);
    setErrors({});

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/resend-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setIsResending(false);
        setResendTimer(30);
      } else {
        setIsResending(false);
        setErrors({ otp: "Failed to resend link. Try again later." });
      }
    } catch (err) {
      console.error(err);
      setIsResending(false);
    }
  };

  // ✅ RENDER
  return (
    <RedirectIfAuthenticated>
    <AuthLayout title="Emfixx | Create an Account">
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-full max-w-md p-2 bg-white">
          <div className="relative z-10 flex items-center justify-center mb-6 text-center lg:hidden">
            <Logo logo="EMFIXX" companyName="Emfixx" />
          </div>

          {/* --- SIGNUP --- */}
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
                      <CheckCircle2 className="ml-4 text-green-500" />
                    ) : null
                  }
                  error={errors.confirmPassword}
                />

                <div className="flex items-center justify-center gap-2 mt-6 text-sm text-gray-600">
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
                  href="/login"
                  className="font-bold cus-text-primary hover:underline"
                >
                  Log in
                </Link>
              </p>
            </>
          )}

          {/* --- VERIFY LINK SENT --- */}
          {step === "verify" && (
            <>
              <MailIcon className="w-16 h-16 mx-auto mb-4 text-gray-500" />
              <h4 className="mb-4 font-semibold text-center cus-text-primary">
                Verify Your Email
              </h4>
              <p className="mb-6 text-center text-gray-500">
                We’ve sent a verification link to <strong>{email}</strong>.
                <br />
                Click the link in your email to verify your account.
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
                    disabled={isResending}
                    className={`font-semibold cus-text-primary hover:underline ${
                      isResending ? "opacity-50" : ""
                    }`}
                  >
                    {isResending ? "Resending..." : "Resend Link"}
                  </button>
                )}
              </div>
            </>
          )}

          {/* --- SUCCESS --- */}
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
                href="/login"
                className="inline-block w-full py-3 rounded-3xl text-white bg-[#00104c] hover:bg-[#00104c]/90"
              >
                Go to Login
              </Link>
            </div>
          )}

          {/* --- ERROR --- */}
          {step === "error" && (
           <div className="py-10 text-center">
            <h4 className="mb-10 font-semibold text-red-600">
              Verification Failed
            </h4>
            <button
              onClick={() => (window.location.href = "/signup")}
              className="inline-block w-full py-3 rounded-3xl text-white bg-[#00104c] hover:bg-[#00104c]/90"
            >
              Try Again
            </button>
          </div>

          )}
        </div>
      </div>
    </AuthLayout>
    </RedirectIfAuthenticated>
  );
}

