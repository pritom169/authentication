import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.get("/profile", requireAuth, (req, res) => {
  const { auth } = req;

  res.json({
    sub: auth?.sub,
    email: auth?.email,
    emailVerified: auth?.email_verified,
    name: auth?.name,
    givenName: auth?.given_name,
    familyName: auth?.family_name,
    preferredUsername: auth?.preferred_username,
    roles: auth?.realm_access?.roles ?? [],
    issuedAt: auth?.iat ? new Date(auth.iat * 1000).toISOString() : null,
    expiresAt: auth?.exp ? new Date(auth.exp * 1000).toISOString() : null,
  });
});

export default router;
