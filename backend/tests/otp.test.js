import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import User from "../models/User.js";
import { sendOtp, verifyOtp, forgotPassword, verifyResetOtp, resetPassword, verifyLoginOtp } from "../controllers/authControllers.js";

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
