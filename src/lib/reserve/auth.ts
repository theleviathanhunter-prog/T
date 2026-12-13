import { cookies } from "next/headers";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "nocturne_admin";
const SESSION_HOURS = 12;

/** Demo password shown on the sign-in screen until ADMIN_PASSWORD is set. */
export const DEFAULT_PASSWORD = "nocturne-lisboa";

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD;
}

function secret(): string {
  return process.env.ADMIN_SESSION_SECRET || `nocturne-session:${adminPassword()}`;
}

export function usesDefaultPassword(): boolean {
  return !process.env.ADMIN_PASSWORD;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function checkPassword(candidate: string): boolean {
  const expected = sign(`password:${adminPassword()}`);
  const given = sign(`password:${candidate}`);
  return safeEqual(expected, given);
}

export function issueSession(): { value: string; expires: Date } {
  const expiresAt = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  const nonce = randomBytes(6).toString("hex");
  const payload = `${expiresAt}.${nonce}`;
  return {
    value: `${payload}.${sign(payload)}`,
    expires: new Date(expiresAt),
  };
}

export function verifySession(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expiresAt, nonce, signature] = parts;
  if (!safeEqual(sign(`${expiresAt}.${nonce}`), signature)) return false;
  return Number(expiresAt) > Date.now();
}

export async function readSession(): Promise<boolean> {
  const jar = await cookies();
  return verifySession(jar.get(ADMIN_COOKIE)?.value);
}
