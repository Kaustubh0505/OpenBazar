# OTP email delivery

The backend sends signup, login, and password reset codes by email. Codes expire after five minutes and can be used only for their intended purpose.

## Personal Gmail on Render free

Render free web services cannot send SMTP traffic on port 587. To send from a personal Gmail address, use the Gmail API over HTTPS. On the **backend Render service**, set:

```env
EMAIL_USER=kaustubhhiwanj182@gmail.com
GMAIL_REFRESH_TOKEN=your_oauth_refresh_token
GMAIL_CLIENT_ID=your_web_oauth_client_id
GMAIL_CLIENT_SECRET=your_web_oauth_client_secret
```

The `GMAIL_CLIENT_ID` and `GMAIL_CLIENT_SECRET` settings are optional when the existing `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` belong to the same OAuth client that issued the refresh token. A separate Web OAuth client is preferable for mail. `EMAIL_PASS` is not used by the Gmail API.

To get the refresh token:

1. In Google Cloud, enable the **Gmail API** for the project that owns the OAuth client. Configure its OAuth consent screen and add `kaustubhhiwanj182@gmail.com` as a test user if the app is in Testing mode.
2. For a Web OAuth client, add `https://developers.google.com/oauthplayground` as an authorized redirect URI.
3. Open [OAuth 2.0 Playground](https://developers.google.com/oauthplayground/). In its settings, select **Use your own OAuth credentials** and enter that client's ID and secret.
4. Request only `https://www.googleapis.com/auth/gmail.send`, authorize using `kaustubhhiwanj182@gmail.com`, and exchange the authorization code for tokens. Copy the **refresh token** into Render, never into the repository or Vercel.
5. Redeploy the backend, then request an OTP to an inbox you control and check both the inbox and Render logs.

Google OAuth apps left in external **Testing** mode issue refresh tokens that expire after seven days for the `gmail.send` scope. Move the OAuth app to an appropriate production state before relying on this for ongoing delivery, subject to Google's verification rules.

## Verified-domain mail provider alternative

If you later get a verified sending domain, you can instead set these variables on Render to use Resend's HTTPS API:

```env
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=OpenBazar <noreply@your-verified-domain.com>
```

Verify the sender domain in Resend before sending to customers. The address in `EMAIL_FROM` must belong to that domain. Gmail API takes priority if `GMAIL_REFRESH_TOKEN` is set. Keep all credentials private; they do not belong in Vercel or any `NEXT_PUBLIC_` variable. The existing `EMAIL_USER` and `EMAIL_PASS` remain as a local or paid Render SMTP fallback when neither HTTPS provider is configured.

To verify after deployment, request a code from signup or forgot password using an email inbox you control, then check the inbox and Render logs. The API returns HTTP 503 with a retry message when the mail provider fails.
