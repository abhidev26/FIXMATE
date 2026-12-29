
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { connectDatabase } from "./config/database.js";
import apiRoutes from "./routes/index.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { notFoundHandler } from "./middleware/not-found.middleware.js";

dotenv.config({
  path: new URL("../.env", import.meta.url),
});

const app = express();

const PORT = Number(process.env.PORT) || 4000;

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Request middleware
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));

// Welcome route
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to FIXMATE API",
    version: "1.0.0",
  });
});

// Health check
app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "FIXMATE API is running successfully",
    service: "fixmate-api",
    status: "healthy",
    database: "check server logs",
    timestamp: new Date().toISOString(),
  });
});

// Mount all API modules
app.use("/api/v1", apiRoutes);

// Handle unknown routes
app.use(notFoundHandler);

// Centralized error handler (must remain last)
app.use(errorHandler);

// Start server
const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();

    app.listen(PORT, () => {
      console.log("-------------------------------------");
      console.log("       FIXMATE BACKEND SERVER");
      console.log("-------------------------------------");
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Health: http://localhost:${PORT}/api/v1/health`);
      console.log(`API Base: http://localhost:${PORT}/api/v1`);
      console.log("-------------------------------------");
    });
  } catch (error) {
    console.error("Unable to start FIXMATE API:", error);
    process.exit(1);
  }
};

void startServer();
