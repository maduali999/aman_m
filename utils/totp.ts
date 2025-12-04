// utils/totp.ts
import { hmac } from "@noble/hashes/hmac";
import { sha256 } from "@noble/hashes/sha256";
import { hexToBytes } from "@noble/hashes/utils";

/**
 * Generate TOTP code (RFC-6238 style, SHA-256 version)
 */
export function generateTotp(
  secretHex: string,
  timeStep: number = 30,
  digits: number = 6,
  nowOverrideSec?: number
): string {
  const secret = hexToBytes(secretHex);

  const nowSec = nowOverrideSec ?? Math.floor(Date.now() / 1000);
  const counter = BigInt(Math.floor(nowSec / timeStep));

  // Convert counter to 8-byte big-endian buffer
  const counterBytes = new Uint8Array(8);
  let tmp = counter;
  for (let i = 7; i >= 0; i--) {
    counterBytes[i] = Number(tmp & 0xffn);
    tmp >>= 8n;
  }

  const digest = hmac(sha256, secret, counterBytes);

  const offset = digest[digest.length - 1] & 0x0f;

  const binary =
    ((digest[offset] & 0x7f) << 24) |
    (digest[offset + 1] << 16) |
    (digest[offset + 2] << 8) |
    digest[offset + 3];

  return (binary % 10 ** digits).toString().padStart(digits, "0");
}

/**
 * Verify TOTP, allowing slight clock drift
 */
export function verifyTotp(
  secretHex: string,
  otp: string,
  timeStep: number = 30,
  digits: number = 6,
  window: number = 1
): boolean {
  const nowSec = Math.floor(Date.now() / 1000);

  for (let w = -window; w <= window; w++) {
    const candidate = generateTotp(secretHex, timeStep, digits, nowSec + w * timeStep);
    if (candidate === otp) return true;
  }

  return false;
}
