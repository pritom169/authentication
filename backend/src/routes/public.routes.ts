import { Router } from "express";

const router = Router();

router.get("/public/message", (_req, res) => {
  res.json({
    message: "This is a public endpoint — no authentication required.",
    timestamp: new Date().toISOString(),
  });
});

export default router;
