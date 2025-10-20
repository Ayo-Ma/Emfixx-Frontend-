"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthLayout from "./components/layouts/AuthLayout";
import { Input } from "./components/ui/form/Input";
import { Mail, LockIcon } from "lucide-react";
import Logo from "./components/common/Logo";
import { Loader } from "./components/ui";


export default function Home() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);

  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    if (!value) setErrors((prev) => ({ ...prev, email: "Email is required." }));
    else if (!validateEmail(value))
      setErrors((prev) => ({ ...prev, email: "Please enter a valid email address." }));
    else setErrors((prev) => ({ ...prev, email: undefined }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    if (!value) setErrors((prev) => ({ ...prev, password: "Password is required." }));
    else setErrors((prev) => ({ ...prev, password: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { email?: string; password?: string } = {};
    if (!email) newErrors.email = "Email is required.";
    else if (!validateEmail(email)) newErrors.email = "Please enter a valid email address.";
    if (!password) newErrors.password = "Password is required.";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    // Start loading overlay
    setLoading(true);
    setTimer(0);

    const timerInterval = setInterval(() => {
      setTimer((t) => t + 1);
    }, 1000);

    try {
      // 🔹 Simulate API delay or replace with your actual login API call
      await new Promise((resolve) => setTimeout(resolve, 3000));

      console.log("✅ Login successful:", { email });

      // 🔹 Redirect after API success
      router.push("/dashboard");
    } catch (error) {
      console.error("❌ Login failed:", error);
    } finally {
      clearInterval(timerInterval);
      setLoading(false);
    }
  };

  // 🔹 Fallback redirect if timer exceeds 5s (no API call made)
  useEffect(() => {
    if (loading && timer >= 5) {
      console.log("⏳ Timer elapsed, redirecting...");
      setLoading(false);
      router.push("/dashboard");
    }
  }, [timer, loading, router]);

  return (
    <AuthLayout title="Emfixx | Log In">
      <div className="relative flex items-center justify-center min-h-screen">
        {/* 🔹 Fullscreen Overlay Loader */}
        {loading && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center transition-all bg-white/90 backdrop-blur-sm">
            <Loader size={60} />
            <p className="mt-4 text-[#00104c] font-semibold">
              Logging in... 
              {/* <span className="text-sm text-gray-500">{timer}s</span> */}
            </p>
          </div>
        )}

        {/* 🔹 Login Form */}
        <div className="z-10 w-full max-w-md p-2 bg-white">
          <div className="relative z-10 flex items-center justify-center mb-6 text-center lg:hidden">
            <Logo logo="EMFIXX" companyName="Emfixx" />
          </div>

          <h4 className="mb-6 font-semibold text-center cus-text-primrary">Welcome Back</h4>
          <h6 className="mb-6 text-center text-gray-600">
            Enter your account email and password
          </h6>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-6">
              <Input
                type="email"
                label="Email Address"
                icon={<Mail />}
                placeholder="Enter your email"
                value={email}
                onChange={handleEmailChange}
                error={errors.email}
              />

              <Input
                type="password"
                label="Password"
                icon={<LockIcon />}
                placeholder="Enter your password"
                value={password}
                onChange={handlePasswordChange}
                error={errors.password}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="h-[50px] mt-6 w-full px-4 py-2 text-white bg-[#00104c] hover:bg-[#00104c]/90 transition disabled:opacity-50 rounded"
            >
              {loading ? "Please wait..." : "Log In"}
            </button>
          </form>

          <p className="mt-6 text-center text-gray-500">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-bold cus-text-primary hover:underline">
              Sign Up
            </Link>
          </p>

          <p className="mt-1 text-center">
            <Link
              href="/reset-password"
              className="font-bold cus-text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}
