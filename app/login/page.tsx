"use client";

import { useState } from "react";
// import { useAuth } from "@/app/context/AuthContext";
import AuthLayout from "../layouts/AuthLayout";
import { Input } from "../components/ui/form/Input";
import { Mail } from "lucide-react";

export default function LoginPage() {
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
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
        <h2 className="text-center mb-6">Welcome Back</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
                type="email"
                label="Email Address"
                placeholder="Email Address"
                icon={<Mail size={20} />}
                error="Invalid email address"
            />
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
    </AuthLayout>
  );
}
