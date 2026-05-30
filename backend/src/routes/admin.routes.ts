import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";

const router = Router();

router.get("/admin/dashboard", requireAuth, requireRole("admin"), (req, res) => {
  res.json({
    message: "Welcome to the admin dashboard",
    user: req.auth?.preferred_username,
    roles: req.auth?.realm_access?.roles ?? [],
    stats: {
      totalUsers: 42,
      activeToday: 18,
      pendingApprovals: 3,
    },
  });
});

router.get("/admin/settings", requireAuth, requireRole("admin"), (_req, res) => {
  res.json({
    settings: {
      maintenanceMode: false,
      maxSessionDuration: 3600,
      allowRegistration: true,
    },
  });
});

export default router;
