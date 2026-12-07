# OTP email delivery

The backend sends signup, login, and password reset codes by email. Codes expire after five minutes and can be used only for their intended purpose.

## Render free service

Render free web services cannot send SMTP traffic on port 587. Set these environment variables on the **backend Render service** to use Resend's HTTPS API:

```env
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=OpenBazar <noreply@your-verified-domain.com>
```

Verify the sender domain in Resend before sending to customers. The address in `EMAIL_FROM` must belong to that domain. Keep the API key private; it does not belong in Vercel or any `NEXT_PUBLIC_` variable. Redeploy the backend after setting the values. The existing `EMAIL_USER` and `EMAIL_PASS` remain as a local or paid Render SMTP fallback when `RESEND_API_KEY` is absent.

To verify after deployment, request a code from signup or forgot password using an email inbox you control, then check the inbox and Render logs. The API returns HTTP 503 with a retry message when the mail provider fails.
