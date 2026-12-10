import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "voltaje_admin";
const WEEK = 7 * 24 * 60 * 60 * 1000;

export function adminPassword() {
  const fromEnv = process.env.ADMIN_PASSWORD?.trim();
  return fromEnv || "voltaje-demo";
}

export function showDemoPassword() {
  return adminPassword() === "voltaje-demo";
}

function sessionSecret() {
  return process.env.SESSION_SECRET?.trim() || "voltaje-dev-session-secret";
}

export function passwordOk(input: string) {
  const expected = adminPassword();
  const left = Buffer.from(input);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function signAdminToken() {
  const exp = Date.now() + WEEK;
  const payload = `v1.${exp}`;
  const mac = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  return `${payload}.${mac}`;
}

export function verifyAdminToken(token: string | undefined | null) {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [version, exp, mac] = parts;
  if (version !== "v1" || !exp || !mac) return false;
  const expected = createHmac("sha256", sessionSecret()).update(`${version}.${exp}`).digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  const expires = Number(exp);
  return Number.isFinite(expires) && expires > Date.now();
}

export function cookieOptions(req: Request) {
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? "";
  let secure = false;
  if (base.startsWith("https://")) secure = true;
  else if (!base && req.headers.get("x-forwarded-proto") === "https") secure = true;
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: WEEK / 1000,
  };
}

export async function isAdmin() {
  const jar = await cookies();
  return verifyAdminToken(jar.get(COOKIE)?.value);
}

export function adminCookieName() {
  return COOKIE;
}
