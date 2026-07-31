"use client";
import { useState, useRef, useEffect } from "react";

export default function Fast2SMSLogin() {
  const [step, setStep] = useState(0); // 0: Phone, 1: OTP, 2: Review, 3: Success
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successAnim, setSuccessAnim] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (phone.length !== 10) return setError("Enter a valid 10-digit number.");

    setLoading(true);
    try {
      const res = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (data.success) {
        setStep(1);
        setTimeout(() => otpRefs.current[0]?.focus(), 100);
      } else {
        setError(data.error);
      }
    } catch {
      setError("Failed to reach server.");
    }
    setLoading(false);
  };

  const handleOtpChange = (index: number, val: string) => {
    if (!/^[0-9]*$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);

    if (val !== "" && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const verifyOtp = async () => {
    const code = otp.join("");
    if (code.length !== 6) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, otp: code }),
      });
      const data = await res.json();

      if (data.success) {
        setSuccessAnim(true);
        setTimeout(() => setStep(2), 2000);
      } else {
        setOtp(["", "", "", "", "", ""]);
        setError("Invalid OTP. Try again.");
        setTimeout(() => setError(""), 2000);
        otpRefs.current[0]?.focus();
      }
    } catch {
      setError("Verification failed.");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (otp.join("").length === 6 && step === 1) verifyOtp();
  }, [otp]);

  return (
    <div className="min-h-screen relative flex items-center justify-center font-sans text-white">
      <div className="bubbles-container">
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
      </div>

      <div className="w-full max-w-md p-6 sm:p-8 bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl relative z-10 transition-all duration-500 mx-4">

        <div className="flex justify-center space-x-2 mb-8">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`h-1.5 w-12 rounded-full transition-colors duration-300 ${
                step >= i ? "bg-white" : "bg-white/20"
              }`}
            />
          ))}
        </div>

        {step === 0 && (
          <form
            onSubmit={handleSendOtp}
            className="animate-bounce-in flex flex-col items-center"
          >
            <h1 className="text-2xl sm:text-3xl font-bold mb-2 tracking-tight text-center">
              Rajadeepusooriya Pvt Ltd
            </h1>
            <p className="text-white/80 mb-8 text-center text-sm">
              Enter your registered mobile number to access the portal.
            </p>

            <div className="w-full relative glow-effect rounded-xl transition-all duration-300 transform focus-within:scale-105">
              <span className="absolute left-4 top-4 text-white/60 font-semibold">
                +91
              </span>
              <input
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Mobile Number"
                className="w-full bg-white/10 border border-white/30 rounded-xl py-4 pl-14 pr-4 text-white placeholder-white/40 focus:outline-none focus:bg-white/20 transition-all font-medium tracking-wider"
              />
            </div>

            {error && (
              <p className="text-red-300 mt-4 text-sm font-medium animate-pop bg-red-500/20 border border-red-400/40 rounded-lg px-4 py-3 text-center">
                {error}
              </p>
            )}

            <button
              disabled={loading}
              className="w-full mt-6 bg-white text-orange-500 font-bold py-4 rounded-xl shadow-lg hover:bg-gray-100 hover:scale-105 transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? "Sending..." : "Continue"}
            </button>
          </form>
        )}

        {step === 1 && (
          <div
            className={`flex flex-col items-center ${
              error ? "animate-shake" : "animate-bounce-in"
            }`}
          >
            <h1 className="text-2xl sm:text-3xl font-bold mb-2 text-center">
              Verify Identity
            </h1>
            <p className="text-white/80 mb-8 text-sm">
              Code sent to +91 {phone}
            </p>

            <div className="flex space-x-2 sm:space-x-3 mb-6">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  className={`w-9 sm:w-12 h-11 sm:h-14 text-center text-xl sm:text-2xl font-bold bg-white/10 border-2 rounded-xl focus:outline-none transition-all duration-300 transform focus:-translate-y-2
                    ${digit ? "border-white animate-pop" : "border-white/30"}
                    ${
                      successAnim
                        ? "glow-success"
                        : "focus:border-white focus:bg-white/20"
                    }
                    ${
                      error
                        ? "border-red-400 bg-red-400/20 shadow-[0_0_15px_rgba(248,113,113,0.6)]"
                        : ""
                    }
                  `}
                />
              ))}
            </div>

            {error && (
              <div className="flex items-center text-red-100 font-semibold mb-4 drop-shadow-md bg-red-500/25 border border-red-400/40 rounded-xl px-4 py-3 text-sm text-center justify-center">
                <span className="mr-2 text-xl">✗</span> {error}
              </div>
            )}

            {successAnim && (
              <div className="flex items-center text-green-300 font-bold mb-4 drop-shadow-md animate-pop bg-green-500/25 border border-green-400/40 rounded-xl px-4 py-3 text-sm justify-center">
                <span className="mr-2 text-xl">✓</span> OTP verified! Logging
                in...
              </div>
            )}

            <button
              onClick={() => setStep(0)}
              className="text-white/60 text-sm hover:text-white transition-colors underline underline-offset-4 mt-4"
            >
              Change Number
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="animate-bounce-in flex flex-col items-center w-full">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2 text-center">
              Welcome!
            </h1>
            <p className="text-white/80 mb-8 text-center text-sm">
              How was your login experience today?
            </p>

            <div className="flex space-x-2 mb-8">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className={`text-4xl transition-all duration-300 ${
                    rating >= star
                      ? "text-yellow-400 scale-125 rotate-12 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]"
                      : "text-white/30 hover:text-white/50 hover:scale-110"
                  }`}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Any expectations or feedback for the Deepu Siva team?"
              className="w-full bg-white/10 border border-white/30 rounded-xl p-4 text-sm text-white placeholder-white/40 focus:outline-none focus:bg-white/20 transition-all min-h-[100px] mb-6 glow-effect"
            />

            <button
              onClick={() => setStep(3)}
              disabled={!rating}
              className="w-full bg-white text-orange-500 font-bold py-4 rounded-xl shadow-lg hover:bg-gray-100 hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100"
            >
              Submit Feedback
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="animate-bounce-in flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(255,255,255,0.5)]">
              <span className="text-orange-500 text-5xl">🎉</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-4 text-center">
              Thank You!
            </h1>
            <p className="text-white/90 font-medium">
              {rating >= 4
                ? "We are thrilled you had a great experience with our new portal."
                : "Thank you for the feedback, we will keep improving."}
            </p>
            {feedback && (
              <p className="text-white/60 text-sm mt-4 italic">
                &ldquo;{feedback}&rdquo;
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
