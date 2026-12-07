import nodemailer from "nodemailer";

export const sendEmail = async ({ to, subject, text }) => {
  if (process.env.GMAIL_REFRESH_TOKEN) {
    const clientId = process.env.GMAIL_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GMAIL_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET;
    if (!clientId || !clientSecret || !process.env.EMAIL_USER) {
      throw new Error("Gmail API requires a client ID, client secret, and EMAIL_USER");
    }

    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: process.env.GMAIL_REFRESH_TOKEN,
        grant_type: "refresh_token",
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!tokenResponse.ok) {
      throw new Error(`Gmail authorization failed (${tokenResponse.status})`);
    }
    const { access_token: accessToken } = await tokenResponse.json();
    if (!accessToken) {
      throw new Error("Gmail authorization returned no access token");
    }

    const composer = nodemailer.createTransport({ streamTransport: true, buffer: true });
    const { message } = await composer.sendMail({
      from: `"OpenBazar" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
    });
    const sendResponse = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw: message.toString("base64url") }),
      signal: AbortSignal.timeout(10000),
    });
    if (!sendResponse.ok) {
      throw new Error(`Gmail rejected the message (${sendResponse.status})`);
    }
    return;
  }

  if (process.env.RESEND_API_KEY) {
    if (!process.env.EMAIL_FROM) {
      throw new Error("EMAIL_FROM must be set when using RESEND_API_KEY");
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, text }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(`Email provider rejected the message (${response.status}): ${body.message || "unknown error"}`);
    }
    return;
  }

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("Email delivery is not configured");
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    connectionTimeout: 10000,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

  await transporter.sendMail({
    from: `"OpenBazar" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
  });
};

