"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, LockIcon } from "lucide-react";

import AuthLayout from "app/components/layouts/AuthLayout";
import { Button, Input, Loader } from "app/components/ui";
import Logo from "app/components/common/Logo";
import { useAuth } from "app/context/AuthContext";
import RedirectIfAuthenticated from "app/components/auth/RedirectIfAuthenticated";

type FormErrors = {
  email?: string;
  password?: string;
  general?: string;
};

export default function LoginPage() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const API_BASEURL = process.env.NEXT_PUBLIC_API_BASEURL;

  const validateEmail = (value: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const validationErrors: FormErrors = {};

    if (!email) validationErrors.email = "Email is required.";
    else if (!validateEmail(email))
      validationErrors.email = "Please enter a valid email address.";

    if (!password) validationErrors.password = "Password is required.";

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASEURL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrors({
          general: data?.message || "Invalid login credentials.",
        });
        return;
      }

      login(
        {
          token: data.token,
          refreshToken: data.refreshToken,
          expiresAt: data.expiresAt,
          user: data.user,
          requirePasswordChange: data.requirePasswordChange,
          isFirstLogin: data.isFirstLogin,
        },
        rememberMe
      );
    } catch (error) {
      console.error("Login network error:", error);
      setErrors({
        general:
          error instanceof TypeError
            ? "Cannot reach server. Check API URL or network."
            : "Unexpected error occurred.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <RedirectIfAuthenticated>
      <AuthLayout title="Emfixx | Log In">
        <div className="relative flex items-center justify-center min-h-screen">
          {loading && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm">
              <Loader color="text-[#00104c]" size={80} />
            </div>
          )}

          <div className="z-10 w-full max-w-md p-2">
            <div className="flex justify-center mb-6 lg:hidden">
              <Logo logo="EMFIXX" companyName="Emfixx" />
            </div>

            <h4 className="mb-2 font-semibold text-center text-[#00104c]">
              Welcome Back
            </h4>
            <p className="mb-6 text-center text-gray-600">
              Enter your account email and password
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                type="email"
                label="Email Address"
                icon={<Mail />}
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
              />

              <Input
                type="password"
                label="Password"
                icon={<LockIcon />}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
              />

              {errors.general && (
                <p className="text-sm text-red-600">{errors.general}</p>
              )}

              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 accent-[#00104c]"
                />
                Remember Me
              </label>

              <Button
                type="submit"
                disabled={loading}
                variant="primaryRound"
                className="h-[50px] w-full mt-4"
              >
                Log In
              </Button>
            </form>

            <p className="mt-4 text-center">
              <Link
                href="/auth/reset-password"
                className="font-bold cus-text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </p>

            <p className="mt-1 text-center text-gray-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/auth/signup"
                className="font-bold cus-text-primary hover:underline"
              >
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </AuthLayout>
    </RedirectIfAuthenticated>
  );
}
