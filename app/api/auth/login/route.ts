import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { email, password } = await req.json();

  // STEP 1 — Authenticate with backend
  const backendRes = await fetch(
    process.env.NEXT_PUBLIC_API_BASEURL + "/api/v1/auth/login/email",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }
  );

  if (!backendRes.ok) {
    return NextResponse.json(
      { message: "Invalid credentials" },
      { status: 401 }
    );
  }

  const { accessToken, refreshToken, role } = await backendRes.json();

  // STEP 2 — Use NextResponse to SET cookies
  const res = NextResponse.json({ message: "Login successful" });

  res.cookies.set("access_token", accessToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
  });

  res.cookies.set("refresh_token", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
  });

  res.cookies.set("role", role, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
  });

  return res;
}
