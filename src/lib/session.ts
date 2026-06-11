import { jwtVerify, SignJWT } from "jose";

import { requiredEnv } from "@/lib/env";

export const SESSION_COOKIE = "rental_news_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

export type SessionPayload = {
  userId: string;
  email: string;
  role: "ADMIN";
};

function encodedSecret() {
  return new TextEncoder().encode(requiredEnv("AUTH_SECRET"));
}

export async function signSession(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(encodedSecret());
}

export async function verifySessionToken(token: string) {
  const { payload } = await jwtVerify(token, encodedSecret(), {
    algorithms: ["HS256"],
  });

  if (
    typeof payload.userId !== "string" ||
    typeof payload.email !== "string" ||
    payload.role !== "ADMIN"
  ) {
    return null;
  }

  return {
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
  } satisfies SessionPayload;
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
