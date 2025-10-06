import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { email } = await req.json();
  if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });
  // Pretend to send email
  return NextResponse.json({ message: `Verification code sent to ${email}` });
}
