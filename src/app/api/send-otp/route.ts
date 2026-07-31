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
    const provider = process.env.ACTIVE_SMS_PROVIDER || "mock";

    switch (provider) {
      case "fast2sms": {
        const apiKey = process.env.FAST2SMS_API_KEY;
        if (!apiKey) {
          throw new Error("Fast2SMS API key missing in Vercel");
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        const f2sResponse = await fetch(
          "https://www.fast2sms.com/dev/bulkV2",
          {
            method: "POST",
            headers: {
              authorization: apiKey,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              route: "otp",
              variables_values: otp,
              numbers: cleanPhone,
            }),
          }
        );

        const f2sData = await f2sResponse.json();

        if (!f2sData.return) {
          throw new Error(f2sData.message || "Fast2SMS API failed");
        }

        (global as any).otpStore[cleanPhone] = {
          otp,
          expiry: Date.now() + 5 * 60 * 1000,
        };

        return NextResponse.json({
          success: true,
          message: "OTP sent successfully",
        });
      }

      case "mock":
      default: {
        (global as any).otpStore[cleanPhone] = {
          otp: "123456",
          expiry: Date.now() + 5 * 60 * 1000,
        };

        return NextResponse.json({
          success: true,
          message: "Mock OTP sent",
        });
      }
    }
  } catch (error: any) {
    console.error("[send-otp Error]:", error.message || error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to send OTP" },
      { status: 500 }
    );
  }
}
