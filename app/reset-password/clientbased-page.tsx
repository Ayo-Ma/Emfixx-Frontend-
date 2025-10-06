"use client";

import { useState } from "react";
import { Input, Button } from "../components/ui";
import AuthLayout from "../layouts/AuthLayout";
import { MailIcon, LockIcon, CheckCircle2, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1); // step 4 = success screen
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const generateToken = () =>
    Math.floor(100000 + Math.random() * 900000).toString();

  const handleSendEmail = async () => {
    setLoading(true);
    setMessage("");

    setTimeout(() => {
      const generatedToken = generateToken();
      localStorage.setItem("reset_email", email);
      localStorage.setItem("reset_token", generatedToken);
      setStep(2);
      setMessage(`A verification code has been generated: ${generatedToken}`);
      setLoading(false);
    }, 1000);
  };

  const handleVerifyToken = async () => {
    setLoading(true);
    setMessage("");

    setTimeout(() => {
      const storedToken = localStorage.getItem("reset_token");
      const storedEmail = localStorage.getItem("reset_email");

      if (storedEmail === email && storedToken === token) {
        setStep(3);
        setMessage("Token verified. You can now reset your password.");
      } else {
        setMessage("Invalid token or email.");
      }

      setLoading(false);
    }, 800);
  };

  const handleResetPassword = async () => {
    if (password !== confirmPassword) {
      setMessage("Passwords do not match!");
      return;
    }

    setLoading(true);
    setMessage("");

    setTimeout(() => {
      const storedEmail = localStorage.getItem("reset_email");
      if (storedEmail === email) {
        localStorage.setItem(`user_password_${email}`, password);
        localStorage.removeItem("reset_token");
        localStorage.removeItem("reset_email");
        setStep(4); // ✅ Show success screen
      } else {
        setMessage("Reset failed. Please start over.");
      }

      setLoading(false);
    }, 1000);
  };

  const handleStartOver = () => {
    localStorage.removeItem("reset_token");
    localStorage.removeItem("reset_email");
    setStep(1);
    setEmail("");
    setToken("");
    setPassword("");
    setConfirmPassword("");
    setMessage("");
  };

  return (
    <AuthLayout>
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-full max-w-md p-8 bg-white">
          {/* ✅ Hide title when step === 4 */}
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
              <Button
                className="w-full"
                onClick={() => router.push("/login")}
              >
                Go to Login
              </Button>
            </div>
          ) : (
            <>
              {message && (
                <div className="p-3 mb-4 text-sm text-center text-gray-700 bg-gray-100 rounded-lg">
                  {message}
                </div>
              )}

              {step === 1 && (
                <>
                  <Input
                    type="email"
                    icon={<MailIcon />}
                    label="Email Address"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Button
                    className="w-full mt-4"
                    onClick={handleSendEmail}
                    disabled={loading || !email}
                  >
                    {loading ? "Sending..." : "Send Reset Link"}
                  </Button>
                </>
              )}

              {step === 2 && (
                <>
                  <Input
                    type="text"
                    label="Token"
                    placeholder="Enter verification code"
                    icon={<LockIcon />}
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                  />
                  <Button
                    className="w-full mt-6"
                    onClick={handleVerifyToken}
                    disabled={loading || !token}
                  >
                    {loading ? "Verifying..." : "Verify Code"}
                  </Button>
                </>
              )}

              {step === 3 && (
                <div className="flex flex-col gap-6">
                  <Input
                    type="password"
                    label="New Password"
                    icon={<LockIcon />}
                    placeholder="Enter new password"
                    value={password}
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
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <Button
                    className="w-full mt-6"
                    onClick={handleResetPassword}
                    disabled={loading || !password || !confirmPassword}
                  >
                    {loading ? "Resetting..." : "Reset Password"}
                  </Button>
                </div>
              )}

              {/* Start Over */}
              <div className="mt-4 text-sm text-center text-gray-600">
                {step !== 1 && (
                  <button
                    onClick={handleStartOver}
                    className="text-blue-500 underline"
                  >
                    Start over
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </AuthLayout>
  );
}
