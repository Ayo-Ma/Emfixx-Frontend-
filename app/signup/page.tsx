"use client";

import { useState } from "react";
import Link from "next/link";
import AuthLayout from "../layouts/AuthLayout";
import { Input } from "../components/ui/form/Input";
import { BuildingIcon, MailIcon, LockIcon, CheckCircle2 } from "lucide-react";
import { Checkbox } from "../components/ui/form/Checkbox";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (email && password && confirmPassword && password === confirmPassword) {
      const fakeUser = { id: "1", name: "Test User", email };
      console.log("User Registered:", fakeUser);
    }
  };

  const passwordsMatch =
    password.length > 0 && confirmPassword.length > 0 && password === confirmPassword;

  return (
    <AuthLayout>
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-full max-w-md p-8 bg-white shadow-md rounded-2xl">
          <h4 className="mb-6 font-semibold text-center cus-text-primary">
            Sign Up
          </h4>
          <h6 className="mb-6 text-center text-gray-400">
            Sign up with your details to get started
          </h6>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-6">
              <Input
                type="text"
                label="Company Name"
                icon={<BuildingIcon />}
                placeholder="Enter your Company Name"
              />

              <Input
                type="email"
                label="Company Email Address"
                icon={<MailIcon />}
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <Input
                type="password"
                label="Password"
                icon={<LockIcon />}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <Input
                type="password"
                label="Confirm Password"
                icon={<LockIcon />}
                placeholder="Enter password again"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                // ✅ Show green check icon if passwords match
                icon2={
                  passwordsMatch ? (
                    <CheckCircle2 className="text-green-500" />
                  ) : null
                }
              />
            </div>

            <button
              type="submit"
              className="h-[50px] mt-6 w-full px-4 py-2 text-white bg-[#00104c] hover:bg-[#00104c]/90 transition rounded-3xl"
            >
              Sign Up
            </button>
          </form>

          <div className="flex items-center justify-center gap-2 mt-6 text-gray-500">
            <Checkbox />{" "}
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

          <p className="mt-2 text-center text-gray-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold cus-text-primary hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}
