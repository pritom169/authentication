import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { env } from "../config/env";

const router = Router();

// Demonstrates Keycloak's RFC 7662 token introspection endpoint
router.get("/introspect", requireAuth, async (req, res) => {
  const token = req.token;

  if (!token) {
    res.status(400).json({ error: "No token available" });
    return;
  }

  try {
    const introspectionUrl = `${env.KEYCLOAK_URL}/realms/${env.KEYCLOAK_REALM}/protocol/openid-connect/token/introspect`;

    const response = await fetch(introspectionUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        token,
        client_id: env.KEYCLOAK_CLIENT_ID,
        client_secret: env.KEYCLOAK_CLIENT_SECRET,
      }),
    });

    const introspectionResult = await response.json();

    res.json({
      message: "Token introspection result from Keycloak",
      introspection: introspectionResult,
    });
  } catch (error) {
    res.status(502).json({
      error: "Failed to introspect token with Keycloak",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

export default router;
