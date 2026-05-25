import { Request, Response, NextFunction } from "express";

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const userRoles = req.auth?.realm_access?.roles ?? [];
    const hasRole = roles.some((role) => userRoles.includes(role));

    if (!hasRole) {
      res.status(403).json({
        error: "Forbidden",
        message: `Required role(s): ${roles.join(", ")}`,
        userRoles,
      });
      return;
    }

    next();
  };
}
