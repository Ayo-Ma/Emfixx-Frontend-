"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "app/context/AuthContext";
import { Loader } from "app/components/ui";

/* 🔐 Hard identifiers (from backend) */
const SYSTEM_ADMIN_ROLE_ID = "cb8074ad-a4f1-4e98-944d-86d7df65ac68";
const PLATFORM_ORG_ID = "5a379348-3760-42c1-9006-9ff369ad439d";
const BREAK_GLASS_EMAILS = ["admin@emfixx.com"];

export default function RoleGuard({ children }: { children: ReactNode }) {
  const { auth, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    /* ❌ Not authenticated */
    if (!auth?.user) {
      router.replace("/auth/login");
      return;
    }

    const { user } = auth;

    const email = user.email?.toLowerCase() ?? "";
    const currentPath = pathname.toLowerCase();

    const isSystemAdmin =
      (user.roleId === SYSTEM_ADMIN_ROLE_ID &&
        user.organizationId === PLATFORM_ORG_ID) ||
      BREAK_GLASS_EMAILS.includes(email);

    /* 🔎 URL BAR CHECK */
    const isSuperAdminRoute =
      currentPath === "/super-admin" ||
      currentPath.startsWith("/super-admin/");

    /* 🚫 Non–System Admin typing /super-admin manually */
    if (!isSystemAdmin && isSuperAdminRoute) {
      router.replace("/dashboard");
      return;
    }

    /* 🚫 System Admin typing non–super-admin route */
    if (isSystemAdmin && !isSuperAdminRoute) {
      router.replace("/super-admin/dashboard");
      return;
    }
  }, [auth, loading, pathname, router]);

  /* ⏳ Block UI until auth is resolved */
  if (loading) {
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm">
        <Loader color="text-[#00104c]" size={80} />
      </div>
    );
  }

  /* Extra safety */
  if (!auth?.user) return null;

  return <>{children}</>;
}
