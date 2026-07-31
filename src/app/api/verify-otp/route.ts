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
    const expectedOtp = (global as any).otpStore[cleanPhone];

    delete (global as any).otpStore[cleanPhone];

    if (!expectedOtp) {
      return NextResponse.json(
        { success: false, error: "OTP expired or not requested." },
        { status: 400 }
      );
    }

    if (otp === expectedOtp) {
      return NextResponse.json({
        success: true,
        message: "OTP verified successfully",
      });
    } else {
      return NextResponse.json(
        { success: false, error: "Invalid OTP" },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error("[verify-otp Error]:", error.message || error);
    return NextResponse.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}
