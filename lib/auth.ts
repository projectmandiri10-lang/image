import { SignJWT, jwtVerify } from "jose";
import { getCoreEnv } from "./env";

export const ADMIN_COOKIE_NAME = "cp_admin";

function getSecretKey(): Uint8Array {
  const env = getCoreEnv();
  return new TextEncoder().encode(env.ADMIN_JWT_SECRET);
}

export async function createAdminToken(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function isValidAdminToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload.role === "admin";
  } catch {
    return false;
  }
}
