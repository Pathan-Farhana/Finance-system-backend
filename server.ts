import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { createServer as createViteServer } from "vite";
import { initDB } from "./src/backend/db.ts";
import userRouter from "./src/backend/routes/userRoutes.ts";
import recordRouter from "./src/backend/routes/recordRoutes.ts";
import analyticsRouter from "./src/backend/routes/analyticsRoutes.ts";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize Database
  await initDB();

  app.use(cors());
  app.use(express.json());
  app.use(morgan("dev"));

  // API Routes
  app.use("/api/users", userRouter);
  app.use("/api/records", recordRouter);
  app.use("/api/analytics", analyticsRouter);

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
