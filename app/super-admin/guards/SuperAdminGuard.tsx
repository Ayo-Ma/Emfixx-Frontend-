"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "app/context/AuthContext";

/* 🔐 Hard identifiers (from backend) */
const SYSTEM_ADMIN_ROLE_ID = "cb8074ad-a4f1-4e98-944d-86d7df65ac68";
const PLATFORM_ORG_ID = "5a379348-3760-42c1-9006-9ff369ad439d";
const BREAK_GLASS_EMAILS = ["admin@emfixx.com"];

export default function SuperAdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { auth, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    /* ❌ Not authenticated */
    if (!auth?.user) {
      router.replace("/auth/login");
      return;
    }

    const { user } = auth;
    const email = user.email?.toLowerCase() ?? "";

    const isSystemAdmin =
      (user.roleId === SYSTEM_ADMIN_ROLE_ID &&
        user.organizationId === PLATFORM_ORG_ID) ||
      BREAK_GLASS_EMAILS.includes(email);

    const isSuperAdminRoute =
      pathname === "/super-admin" ||
      pathname.startsWith("/super-admin/");

    /* 🚫 Super Admin accessing non–super-admin route */
    if (isSystemAdmin && !isSuperAdminRoute) {
      router.replace("/super-admin/dashboard");
      return;
    }

    /* 🚫 Non–Super Admin accessing super-admin route */
    if (!isSystemAdmin && isSuperAdminRoute) {
      router.replace("/unauthorized");
      return;
    }
  }, [auth, loading, pathname, router]);

  /* ⛔ Block render until resolved */
  if (loading) return null;
  if (!auth?.user) return null;

  const { user } = auth;
  const email = user.email?.toLowerCase() ?? "";

  const isAuthorized =
    (user.roleId === SYSTEM_ADMIN_ROLE_ID &&
      user.organizationId === PLATFORM_ORG_ID) ||
    BREAK_GLASS_EMAILS.includes(email);

  /* Final render safety */
  const isSuperAdminRoute =
    pathname === "/super-admin" ||
    pathname.startsWith("/super-admin/");

  if (isAuthorized && !isSuperAdminRoute) return null;
  if (!isAuthorized && isSuperAdminRoute) return null;

  return <>{children}</>;
}
