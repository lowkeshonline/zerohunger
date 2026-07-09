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
app.set("trust proxy", 1); // Trust Render's load balancer
const PORT = process.env.PORT;

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
];
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);
app.use(express.json());
app.use(generalLimiter);

app.use("/api/auth", authRoutes);

app.use("/api/posts", postRoutes);

app.use("/api/claims", claimRoutes);

connectDB();

app.use(errorHandler);

app.listen(PORT, () => {
  console.log("Server is running successfully" + " " + PORT);
});
