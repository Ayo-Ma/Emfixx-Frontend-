import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { email, password, token } = await req.json();
  if (!email || !password || !token)
    return NextResponse.json({ error: "Missing data" }, { status: 400 });

  // Simulate password update
  return NextResponse.json({ message: "Password reset successful" });
}
