
"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, LockIcon } from "lucide-react";
import AuthLayout from "app/components/layouts/AuthLayout";
import { Button, Input, Loader } from "app/components/ui";
import Logo from "app/components/common/Logo";
import { useAuth } from "app/context/AuthContext";
import RedirectIfAuthenticated from "app/components/auth/RedirectIfAuthenticated";



export default function LoginPage() {
  const { login } = useAuth(); // ✅ use AuthContext
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);

  const API_BASEURL = "http://localhost:5246";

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
    setErrors({});

    // 🔹 Basic validation
    const newErrors: { email?: string; password?: string } = {};
    if (!email) newErrors.email = "Email is required.";
    else if (!validateEmail(email)) newErrors.email = "Please enter a valid email address.";
    if (!password) newErrors.password = "Password is required.";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    setTimer(0);
    const timerInterval = setInterval(() => setTimer((t) => t + 1), 1000);

    try {
      const res = await fetch(`${API_BASEURL}/api/v1/auth/login/email?useToken=true`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({
          deviceId: crypto.randomUUID(),
          orgCode: "emfixx",
          sudo: false,
          email,
          password,
          rememberMe,
        }),
      });

      const data = await res.json();
      console.log("Login response:", data);

      if (res.status === 200) {
        // ✅ Call AuthContext.login() so token + refresh handling are centralized
        const userData = {
            id: data.userId,
            name: `${data.firstName} ${data.lastName}`,
            email: data.email,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
            rememberMe,
          };

       login(userData, rememberMe); // ✅ handled by AuthContext
       
      } else if ([400, 401, 403].includes(res.status)) {
        setErrors((prev) => ({
          ...prev,
          general: data.description || data.error || "Login failed. Please check your credentials.",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          general: "Unexpected server response. Please try again.",
        }));
      }
    } catch (err) {
      console.error("Login failed:", err);
      setErrors((prev) => ({
        ...prev,
        general: "Network error. Please check your connection.",
      }));
    } finally {
      clearInterval(timerInterval);
      setLoading(false);
    }
  };

  return (
    <RedirectIfAuthenticated>
    <AuthLayout title="Emfixx | Log In">
      <div className="relative flex items-center justify-center min-h-screen">
        {/* 🔹 Loader Overlay */}
        {loading && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center transition-all bg-white/90 backdrop-blur-sm">
            <Loader color="text-[#00104c]" size={80} />
            <p className="mt-4 text-[#00104c] font-semibold">
              Logging in... <span className="text-sm text-gray-500">{timer}s</span>
            </p>
          </div>
        )}

        {/* 🔹 Login Form */}
        <div className="z-10 w-full max-w-md p-2 bg-white">
          <div className="relative z-10 flex items-center justify-center mb-6 text-center lg:hidden">
            <Logo logo="EMFIXX" companyName="Emfixx" />
          </div>

          <h4 className="mb-6 font-semibold text-center text-[#00104c]">Welcome Back</h4>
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

            {/* 🔹 General Error */}
            {errors.general && (
              <p className="mt-3 text-sm text-red-600">{errors.general}</p>
            )}

            {/* 🔹 Remember Me */}
            <div className="flex items-center mt-2">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 border-gray-300 rounded accent-[#00104c]"
              />
              <label className="ml-2 text-sm text-gray-600 cursor-pointer">Remember Me</label>
            </div>

            <Button
              type="submit"
              disabled={loading}
              variant="primaryRound"
              className="h-[50px] mt-6 w-full px-4 rounded-2xl py-2 text-white bg-[#00104c] hover:bg-[#00104c]/90 transition disabled:opacity-50"
            >
              {loading ? "Please wait..." : "Log In"}
            </Button>
          </form>

          <p className="mt-4 text-center">
            <Link href="/reset-password" className="font-bold cus-text-primary hover:underline">
              Forgot password?
            </Link>
          </p>

          <p className="mt-1 text-center text-gray-500">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-bold cus-text-primary hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
    </RedirectIfAuthenticated>
  );
}
