import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import { errorHandler } from "./middleware/error.middleware";
import healthRoutes from "./routes/health.routes";
import publicRoutes from "./routes/public.routes";
import profileRoutes from "./routes/profile.routes";
import adminRoutes from "./routes/admin.routes";
import introspectRoutes from "./routes/introspect.routes";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: ["http://localhost:3000"],
    credentials: true,
  })
);
app.use(express.json());

// Routes
app.use("/api", healthRoutes);
app.use("/api", publicRoutes);
app.use("/api", profileRoutes);
app.use("/api", adminRoutes);
app.use("/api", introspectRoutes);

// Error handling
app.use(errorHandler);

const port = parseInt(env.PORT, 10);
app.listen(port, "0.0.0.0", () => {
  console.log(`Backend API running on http://localhost:${port}`);
  console.log(`Keycloak issuer: ${env.KEYCLOAK_ISSUER}`);
});
