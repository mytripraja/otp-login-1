import { NextResponse } from "next/server";

if (!(global as any).otpStore) {
  (global as any).otpStore = {};
}

export async function POST(request: Request) {
  try {
    const { phone } = await request.json();

    if (!phone) {
      return NextResponse.json(
        { success: false, error: "Phone number is required" },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    const apiKey = process.env.FAST2SMS_API_KEY;

    if (!apiKey) {
      throw new Error("Fast2SMS API Key is missing in Vercel settings");
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    const f2sResponse = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: {
        authorization: apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        route: "otp",
        variables_values: otpCode,
        numbers: cleanPhone,
      }),
    });

    const f2sData = await f2sResponse.json();

    if (f2sData.return === true) {
      (global as any).otpStore[cleanPhone] = otpCode;
      return NextResponse.json({
        success: true,
        message: "OTP sent via Fast2SMS",
      });
    } else {
      throw new Error(f2sData.message || "Failed to send Fast2SMS OTP");
    }
  } catch (error: any) {
    console.error("[send-otp Error]:", error.message || error);
    return NextResponse.json(
      { success: false, error: "Failed to send OTP" },
      { status: 500 }
    );
  }
}
