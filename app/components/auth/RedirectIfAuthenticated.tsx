"use client";

import { useAuth } from "app/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function RedirectIfAuthenticated({
  children,
}: {
  children: React.ReactNode;
}) {
  const { auth, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading || !auth) return;

    const { user } = auth;

    /* =========================
       Safety checks (highest priority)
    ========================== */

    // if (!user.isActive) {
    //   router.replace("/account-suspended");
    //   return;
    // }

    // if (auth.requirePasswordChange) {
    //   router.replace("/auth/change-password");
    //   return;
    // }

    // if (auth.isFirstLogin) {
    //   router.replace("/auth/onboarding");
    //   return;
    // }

    /* =========================
       System Admin (Emfixx CMMS)
    ========================== */

    if (
      user.organizationName === "Emfix CMMS" &&
      user.roleName === "System Administrator"
    ) {
      router.replace("/super-admin/dashboard");
      return;
    }

    /* =========================
       Default authenticated users
    ========================== */

    router.replace("/dashboard");
  }, [loading, auth, router]);

  if (loading) return null;

  return auth ? null : <>{children}</>;
}
