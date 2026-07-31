import { NextResponse } from "next/server";

if (!(global as any).otpStore) {
  (global as any).otpStore = {};
}

export async function POST(request: Request) {
  try {
    const { phone, otp } = await request.json();

    if (!phone || !otp) {
      return NextResponse.json(
        { success: false, error: "Phone and OTP are required" },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/\D/g, "").slice(-10);

    const stored = (global as any).otpStore[cleanPhone];

    if (!stored) {
      return NextResponse.json(
        { success: false, error: "No OTP requested for this number, or it expired." },
        { status: 400 }
      );
    }

    if (Date.now() > stored.expiry) {
      delete (global as any).otpStore[cleanPhone];
      return NextResponse.json(
        { success: false, error: "OTP has expired" },
        { status: 400 }
      );
    }

    if (stored.otp === otp) {
      delete (global as any).otpStore[cleanPhone];
      return NextResponse.json({
        success: true,
        message: "OTP verified successfully",
      });
    }

    return NextResponse.json(
      { success: false, error: "Invalid OTP" },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("[verify-otp Error]:", error.message || error);
    return NextResponse.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}
