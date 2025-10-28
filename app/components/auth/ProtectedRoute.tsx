"use client";
import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "app/context/AuthContext";
import { Loader } from "../ui";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center transition-all bg-white/90 backdrop-blur-sm">
            <Loader color="text-[#00104c]" size={80} />
          </div>
    );
  }

  return <>{user ? children : null}</>;
}
