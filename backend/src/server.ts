import { config } from "dotenv";
import express from "express";
import cors from "cors";
import { errorHandler } from "./middlewares/errorHandler.js";
import { connectDB } from "./config/db.js";
import authRoutes from "./auth/auth.routes.js";
import postRoutes from "./posts/post.routes.js";
import claimRoutes from "./claims/claim.routes.js";
import { generalLimiter, authLimiter } from "./middlewares/rateLimiter.js";

config();

const app = express();
const PORT = process.env.PORT;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(generalLimiter);

app.use("/api/auth", authLimiter, authRoutes);

app.use("/api/posts", postRoutes);

app.use("/api/claims", claimRoutes);

connectDB();

app.use(errorHandler);

app.listen(PORT, () => {
  console.log("Server is running successfully" + " " + PORT);
});
