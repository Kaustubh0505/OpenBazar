import nodemailer from "nodemailer";

export const sendEmail = async ({ to, subject, text }) => {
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

