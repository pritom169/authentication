import { Request, Response, NextFunction } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { env } from "../config/env";
import { KeycloakTokenPayload } from "../types";

const JWKS = createRemoteJWKSet(new URL(env.KEYCLOAK_JWKS_URI));

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Missing or invalid Authorization header" });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: env.KEYCLOAK_ISSUER,
    });

    req.auth = payload as KeycloakTokenPayload;
    req.token = token;
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}
