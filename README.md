# OTP Login - Fast2SMS (otp-login-1)

A Next.js OTP login app using **Fast2SMS** for SMS delivery. This is a sibling project to the Message Central version, with a completely different UI/theme and an added review flow.

## Features

- Phone number login with animated input
- 6-digit OTP input with auto-advance and slide animations
- Correct OTP -> success animation -> review page
- Wrong OTP -> shake animation + error message
- Star rating review + expectations textarea
- Customized thank-you message based on rating
- Orange gradient theme (Fast2SMS branding)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` (see `.env.local.example`):

```
ACTIVE_SMS_PROVIDER=fast2sms
FAST2SMS_API_KEY=your_fast2sms_api_key
```

3. Run locally:

```bash
npm run dev
```

4. Deploy to Vercel, set the environment variables, and connect your subdomain.

## Flow

1. User enters 10-digit mobile number -> `POST /api/send-otp` -> Fast2SMS sends 6-digit OTP
2. User enters OTP -> `POST /api/verify-otp` -> validates against stored OTP
3. On success -> Review page (star rating + expectations)
4. On submit -> Customized thank-you message page

## Vercel Deployment

Connect this repo to Vercel, set these environment variables:

| Key | Value |
| --- | --- |
| `ACTIVE_SMS_PROVIDER` | `fast2sms` |
| `FAST2SMS_API_KEY` | Your Fast2SMS API key |

Add custom domain (e.g., `fast2sms.yourdomain.com`) in Vercel > Project > Domains.
