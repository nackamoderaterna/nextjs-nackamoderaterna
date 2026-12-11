import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Access cookies for password-protected news articles.
 *
 * The cookie holds an HMAC of the article ID and a hash of its password,
 * signed with NEWS_ACCESS_SECRET. Changing the article's password (or the
 * secret) invalidates every cookie for it.
 */

const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

const cookieName = (id: string) =>
  `news_access_${id.replace(/[^a-zA-Z0-9-]/g, "")}`;

function requireSecret(): string {
  const secret = process.env.NEWS_ACCESS_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "NEWS_ACCESS_SECRET must be set and at least 32 characters long",
    );
  }
  return secret;
}

const sha256 = (value: string) => createHash("sha256").update(value).digest();

/** Compares two strings in constant time, whatever their lengths. */
function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(sha256(a), sha256(b));
}

function accessToken(id: string, password: string): string {
  const pwHash = createHash("sha256").update(password).digest("hex");
  return createHmac("sha256", requireSecret())
    .update(`${id}:${pwHash}`)
    .digest("base64url");
}

export function passwordMatches(input: string, stored: string): boolean {
  return safeEqual(input, stored);
}

/** Whether the visitor's cookie is valid for this article and password. */
export async function hasAccess(id: string, password: string): Promise<boolean> {
  const value = (await cookies()).get(cookieName(id))?.value;
  if (!value) return false;
  return safeEqual(value, accessToken(id, password));
}

export async function grantAccess(id: string, password: string): Promise<void> {
  (await cookies()).set(cookieName(id), accessToken(id, password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}
