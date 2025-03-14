import { NextResponse } from "next/server";
export async function POST(request: Request) {
  const { email, otp } = await request.json();
  // Simulate verification (check against stored OTP)
  const storedOtp = "123456"; // Replace with real logic
  if (otp === storedOtp) {
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ success: false }, { status: 400 });
}
