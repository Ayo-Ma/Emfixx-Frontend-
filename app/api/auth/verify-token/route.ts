import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { email, token } = await req.json();
  if (token === "123456") {
    return NextResponse.json({ message: "Token verified" });
  }
  return NextResponse.json({ error: "Invalid token" }, { status: 400 });
}
