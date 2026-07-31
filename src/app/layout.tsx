import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fast2SMS OTP Login",
  description: "Login with OTP via Fast2SMS",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
