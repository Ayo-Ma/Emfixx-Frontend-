"use client";

import { useState } from "react";
import Link from "next/link";
// import { useAuth } from "@/app/context/AuthContext";
import AuthLayout from "../layouts/AuthLayout";
import { Input } from "../components/ui/form/Input";
import { BuildingIcon, MailIcon, LockIcon } from "lucide-react";

export default function SignupPage() {
//   const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // ✅ Normally you'd call your backend API here
    if (email && password) {
      const fakeUser = { id: "1", name: "Test User", email };
    //   login(fakeUser); // Save user & redirect
    }
  };

  return (
    <AuthLayout>
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-8 bg-white">
        <h4 className="mb-6 font-semibold text-center cus-text-primary ">Sign Up</h4>
        <h6 className="mb-6 text-center text-gray-400"> Sign Up with your Detials to get started</h6>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-6">
            <Input
                type="text"
                label="Company Name"
                icon={<BuildingIcon/>}
                placeholder="Enter your email"
                // error="Invalid email address!"
            />
            <Input
                type="email"
                label="Company Email Address"
                icon={<MailIcon />}
                placeholder="Enter your email"
                // error="Invalid email address!"
            />
             <Input
              type="password"
              label="Password"
              icon={<LockIcon />}
              placeholder="Enter password"
            />

            <Input
              type="password"
              label="Confirm Password"
              icon={<LockIcon />}
              placeholder="Enter password again"
            />


           </div>

          <button
            type="submit"
            className="h-[50px] button mt-6 primary w-full px-4 py-2 text-white bg-[#00104c] hover:bg-[#00104c] transition"
          >
            Sign Up
          </button>
        </form>
        <p className="mt-6 text-center text-gray-500"> Already an account? <Link
        href="/login"
        className="font-bold cus-text-primary hover:underline"
        > Log in
        </Link></p>

        <p className="mt-1 text-center"><Link
        href="/reset-password"
        className="font-bold cus-text-primary hover:underline"
        > Forgot password?
        </Link></p>

      </div>
    </div>
    </AuthLayout>
  );
}
