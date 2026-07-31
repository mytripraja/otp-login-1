"use client";

import { useState, useEffect, useRef } from "react";

type Step = "phone" | "otp" | "review" | "thankyou";

const RATING_LABELS = ["", "Poor", "Below Average", "Average", "Good", "Excellent"];
const OTP_LENGTH = 6;

export default function LoginPage() {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [timer, setTimer] = useState(0);
  const [wrongAttempt, setWrongAttempt] = useState(0);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer(timer - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    setPhone(value);
    setError("");
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError("");

    if (value && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    const newOtp = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((char, i) => {
      newOtp[i] = char;
    });
    setOtp(newOtp);
    otpRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  const requestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to send OTP");
      }

      setStep("otp");
      setTimer(60);
    } catch (err: any) {
      setError(err.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const otpString = otp.join("");

      const response = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, otp: otpString }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Invalid OTP");
      }

      setSuccess(true);
      setWrongAttempt(0);
      setTimeout(() => {
        setStep("review");
        setSuccess(false);
      }, 1200);
    } catch (err: any) {
      setWrongAttempt((prev) => prev + 1);
      setOtp(Array(OTP_LENGTH).fill(""));
      setError(err.message || "Wrong OTP. Please try again.");
      otpRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const resendOTP = async () => {
    setOtp(Array(OTP_LENGTH).fill(""));
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.error);

      setTimer(60);
    } catch (err: any) {
      setError(err.message || "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  const submitReview = () => {
    if (rating === 0) {
      setError("Please select a star rating");
      return;
    }
    setStep("thankyou");
  };

  const getRatingEmoji = () => {
    if (rating >= 4) return "🎉";
    if (rating === 3) return "😊";
    if (rating >= 1) return "🙂";
    return "";
  };

  const getCustomMessage = () => {
    if (rating >= 4) {
      return "We are delighted by your feedback! Thank you for choosing us.";
    }
    if (rating === 3) {
      return "Thank you for your feedback. We will work on improving!";
    }
    return "We are sorry your experience was not ideal. Our team will reach out to you soon.";
  };

  const stepNumber = (s: Step) =>
    s === "phone" ? 1 : s === "otp" ? 2 : s === "review" ? 3 : 4;

  const currentStepNum = stepNumber(step);

  return (
    <>
      <div className="bg-animation">
        <div className="bg-circle"></div>
        <div className="bg-circle"></div>
        <div className="bg-circle"></div>
        <div className="bg-circle"></div>
      </div>

      <div className="main-container">
        <div className="card">
          <div className="header">
            <div className="logo-badge">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
            </div>
            <h1 className="title">
              {step === "phone" && "Quick Login"}
              {step === "otp" && "Verify OTP"}
              {step === "review" && "Your Feedback"}
              {step === "thankyou" && "Thank You!"}
            </h1>
            <p className="subtitle">
              {step === "phone" && "Enter your mobile number to continue"}
              {step === "otp" && `Code sent to +91 ${phone}`}
              {step === "review" && "Tell us about your experience"}
              {step === "thankyou" && "See you again soon!"}
            </p>
            <span className="badge">Fast2SMS OTP</span>
          </div>

          {step !== "thankyou" && (
            <div className="steps-bar">
              {[1, 2, 3].map((num) => (
                <div key={num} className="step-chip">
                  <div
                    className={`step-num ${
                      currentStepNum === num ? "active" : ""
                    } ${currentStepNum > num ? "completed" : ""}`}
                  >
                    {currentStepNum > num ? "✓" : num}
                  </div>
                  <span
                    className={`step-label ${
                      currentStepNum === num ? "active" : ""
                    }`}
                  >
                    {num === 1 ? "Phone" : num === 2 ? "OTP" : "Review"}
                  </span>
                  {num < 3 && (
                    <div
                      className={`step-line ${
                        currentStepNum > num ? "completed" : ""
                      }`}
                    ></div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* STEP 1: Phone */}
          {step === "phone" && (
            <form
              onSubmit={requestOTP}
              className="steps-animation"
            >
              <div className="input-group">
                <label className="input-label">Mobile Number</label>
                <div className="phone-input-wrap">
                  <div className="country-code">+91</div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder="Enter 10-digit number"
                    className="phone-input"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || phone.length !== 10}
                className="btn btn-primary"
              >
                <span className="btn-content">
                  {loading ? (
                    <>
                      <span className="spinner"></span>
                      Sending...
                    </>
                  ) : (
                    <>
                      <svg
                        width="20"
                        height="20"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                        />
                      </svg>
                      Send OTP
                    </>
                  )}
                </span>
              </button>

              <p className="phone-hint">
                We'll send a <strong>6-digit</strong> OTP to verify your number
              </p>
            </form>
          )}

          {/* STEP 2: OTP */}
          {step === "otp" && (
            <form
              onSubmit={verifyOTP}
              className="steps-animation"
            >
              <div className="input-group">
                <label className="input-label">Enter OTP</label>
                <div className="otp-row">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        otpRefs.current[index] = el;
                      }}
                      type="tel"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      onPaste={index === 0 ? handleOtpPaste : undefined}
                      className={`otp-box ${digit ? "filled" : ""} ${
                        wrongAttempt > 0 && error ? "error" : ""
                      }`}
                    />
                  ))}
                </div>
                <p className="phone-hint">
                  Code sent to <strong>+91 {phone}</strong>
                </p>
              </div>

              {success && (
                <div
                  className="message success"
                  style={{ animation: "correctGlow 0.8s ease" }}
                >
                  ✓ OTP verified! Logging in...
                </div>
              )}

              {error && (
                <div
                  className="message error"
                  style={{ animation: "wrongGlow 0.8s ease" }}
                >
                  ✗ {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || otp.some((d) => !d)}
                className="btn btn-verify"
              >
                <span className="btn-content">
                  {loading ? (
                    <>
                      <span className="spinner"></span>
                      Verifying...
                    </>
                  ) : (
                    <>
                      <svg
                        width="20"
                        height="20"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      Verify OTP
                    </>
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep("phone");
                  setOtp(Array(OTP_LENGTH).fill(""));
                  setError("");
                }}
                className="btn btn-ghost"
              >
                Change Number
              </button>

              <div className="resend-row">
                {timer > 0 ? (
                  <span>
                    Resend OTP in <span className="timer">{timer}s</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={resendOTP}
                    disabled={loading}
                    className="resend-btn"
                  >
                    {loading ? "Sending..." : "Resend OTP"}
                  </button>
                )}
              </div>
            </form>
          )}

          {/* STEP 3: Review */}
          {step === "review" && (
            <div className="review-section">
              <h3 className="review-title">
                How was your experience? {getRatingEmoji()}
              </h3>
              <p className="review-sub">
                Your feedback helps us improve
              </p>

              <div className="stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => {
                      setRating(star);
                      setError("");
                    }}
                    className={`star ${star <= rating ? "selected" : ""}`}
                    style={{ animationDelay: `${star * 0.1}s` }}
                  >
                    <svg viewBox="0 0 24 24">
                      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                    </svg>
                  </button>
                ))}
              </div>

              <p className="rating-label">
                {rating > 0 ? RATING_LABELS[rating] : "Tap a star to rate"}
              </p>

              <div className="input-group">
                <label className="input-label">Tell us about your expectations</label>
                <textarea
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  placeholder="Share your thoughts, what did you expect?"
                  className="review-textarea"
                />
              </div>

              {error && <div className="message error">{error}</div>}

              <button
                type="button"
                onClick={submitReview}
                className="btn btn-primary"
              >
                Submit Review
              </button>
            </div>
          )}

          {/* STEP 4: Thank You */}
          {step === "thankyou" && (
            <div className="thankyou-section">
              <div className="confetti-emoji">🎊</div>
              <h2 className="thankyou-title">Thank You!</h2>
              <p className="thankyou-text">
                You have successfully logged in and shared your valuable feedback.
              </p>

              <div className="thankyou-card">
                <p className="thankyou-msg">{getCustomMessage()}</p>
                <p className="thankyou-quote">
                  &ldquo;{review.trim() || "No additional comments provided"}&rdquo;
                </p>
              </div>

              <div className="thankyou-card" style={{ marginTop: "12px" }}>
                <p className="thankyou-msg">
                  {rating >= 4
                    ? `You rated us ${rating} ⭐ — We're thrilled!`
                    : rating === 3
                    ? `You rated us ${rating} ⭐ — We'll do better!`
                    : `You rated us ${rating} ⭐ — We appreciate your honesty.`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep("phone");
                  setPhone("");
                  setOtp(Array(OTP_LENGTH).fill(""));
                  setRating(0);
                  setReview("");
                  setError("");
                }}
                className="logout-btn"
              >
                Logout & Start Over
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
