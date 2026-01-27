import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SYSTEM_ADMIN_ROLE_ID = "cb8074ad-a4f1-4e98-944d-86d7df65ac68";
const PLATFORM_ORG_ID = "5a379348-3760-42c1-9006-9ff369ad439d";
const BREAK_GLASS_EMAILS = ["admin@emfixx.com"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  /* 🔐 Read auth payload (from cookie / header) */
  const auth = req.cookies.get("auth")?.value;
  if (!auth) return NextResponse.next();

  let user;
  try {
    user = JSON.parse(auth).user;
  } catch {
    return NextResponse.next();
  }

  const email = user.email?.toLowerCase() ?? "";

  const isSystemAdmin =
    (user.roleId === SYSTEM_ADMIN_ROLE_ID &&
      user.organizationId === PLATFORM_ORG_ID) ||
    BREAK_GLASS_EMAILS.includes(email);

  const isSuperAdminRoute =
    pathname === "/super-admin" ||
    pathname.startsWith("/super-admin/");

  /* 🚫 Super Admin accessing anything else */
  if (isSystemAdmin && !isSuperAdminRoute) {
    return NextResponse.redirect(
      new URL("/super-admin/dashboard", req.url)
    );
  }

  /* 🚫 Non–Super Admin accessing super-admin */
  if (!isSystemAdmin && isSuperAdminRoute) {
    return NextResponse.redirect(
      new URL("/unauthorized", req.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/super-admin/:path*",
  ],
};
