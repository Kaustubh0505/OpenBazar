import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import User from "../models/User.js";
import { sendOtp, verifyOtp, forgotPassword, verifyResetOtp, resetPassword, verifyLoginOtp } from "../controllers/authControllers.js";
import { sendEmail } from "../utils/sendEmail.js";

const users = new Map();
const messages = [];
const originalFindOne = User.findOne;
const originalSave = User.prototype.save;
const originalFetch = globalThis.fetch;

const call = async (handler, body) => {
  const response = { statusCode: 200, status(code) { this.statusCode = code; return this; }, json(data) { this.body = data; return this; } };
  await handler({ body }, response);
  return response;
};

before(() => {
  process.env.JWT_SECRET = "otp-test-secret";
  process.env.RESEND_API_KEY = "test-key";
  process.env.EMAIL_FROM = "OpenBazar <test@example.com>";
  User.findOne = async ({ email }) => users.get(email) || null;
  User.prototype.save = async function () { users.set(this.email, this); return this; };
  globalThis.fetch = async (_url, options) => {
    messages.push(JSON.parse(options.body));
    return { ok: true };
  };
});

after(() => {
  User.findOne = originalFindOne;
  User.prototype.save = originalSave;
  globalThis.fetch = originalFetch;
});

test("signup without phone can resend and verify a six-digit code", async () => {
  const body = { name: "Example User", email: " USER@example.com ", password: "securepass", role: "buyer" };
  assert.equal((await call(sendOtp, body)).statusCode, 200);
  assert.equal((await call(sendOtp, body)).statusCode, 200);
  assert.equal(users.get("user@example.com").phone, undefined);
  const code = messages.at(-1).text.match(/\b\d{6}\b/)[0];
  assert.equal((await call(verifyOtp, { email: body.email, otp: code })).statusCode, 200);
  assert.equal((await call(verifyOtp, { email: body.email, otp: code })).statusCode, 400);
});

test("password reset code cannot log in and is consumed by reset", async () => {
  assert.equal((await call(forgotPassword, { email: "user@example.com" })).statusCode, 200);
  const code = messages.at(-1).text.match(/\b\d{6}\b/)[0];
  assert.equal((await call(verifyLoginOtp, { email: "user@example.com", otp: code })).statusCode, 400);
  assert.equal((await call(verifyResetOtp, { email: "user@example.com", otp: code })).statusCode, 200);
  assert.equal((await call(resetPassword, { email: "user@example.com", otp: code, newPassword: "anotherpass" })).statusCode, 200);
  assert.equal((await call(resetPassword, { email: "user@example.com", otp: code, newPassword: "anotherpass" })).statusCode, 400);
});

test("email provider failure returns retryable error and signup can retry", async () => {
  const send = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: false, status: 403, json: async () => ({ message: "sender not verified" }) });
  const body = { name: "Another User", email: "another@example.com", password: "securepass" };
  try {
    const failed = await call(sendOtp, body);
    assert.equal(failed.statusCode, 503);
    assert.match(failed.body.message, /try again/i);
  } finally {
    globalThis.fetch = send;
  }
  assert.equal((await call(sendOtp, body)).statusCode, 200);
});

test("Gmail API sends a MIME email over HTTPS from the configured mailbox", async () => {
  const originalEnvironment = {
    GMAIL_REFRESH_TOKEN: process.env.GMAIL_REFRESH_TOKEN,
    GMAIL_CLIENT_ID: process.env.GMAIL_CLIENT_ID,
    GMAIL_CLIENT_SECRET: process.env.GMAIL_CLIENT_SECRET,
    EMAIL_USER: process.env.EMAIL_USER,
  };
  const originalMock = globalThis.fetch;
  process.env.GMAIL_REFRESH_TOKEN = "test-refresh-token";
  process.env.GMAIL_CLIENT_ID = "test-client-id";
  process.env.GMAIL_CLIENT_SECRET = "test-client-secret";
  process.env.EMAIL_USER = "kaustubhhiwanj182@gmail.com";
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options });
    if (url.includes("oauth2.googleapis.com")) {
      return { ok: true, json: async () => ({ access_token: "test-access-token" }) };
    }
    return { ok: true };
  };
  try {
    await sendEmail({ to: "buyer@example.com", subject: "OpenBazar code", text: "Your code is 123456" });
    assert.equal(requests.length, 2);
    assert.equal(requests[0].options.body.get("refresh_token"), "test-refresh-token");
    assert.equal(requests[1].url, "https://gmail.googleapis.com/gmail/v1/users/me/messages/send");
    assert.equal(requests[1].options.headers.Authorization, "Bearer test-access-token");
    const mime = Buffer.from(JSON.parse(requests[1].options.body).raw, "base64url").toString();
    assert.match(mime, /From: OpenBazar <kaustubhhiwanj182@gmail.com>/);
    assert.match(mime, /To: buyer@example.com/);
    assert.match(mime, /Your code is 123456/);
  } finally {
    globalThis.fetch = originalMock;
    for (const [key, value] of Object.entries(originalEnvironment)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
