import { config } from "dotenv";
import express from "express";
import { errorHandler } from "./middlewares/errorHandler.js";
import { connectDB } from "./config/db.js";
import authRoutes from "./auth/auth.routes.js";
import postRoutes from "./posts/post.routes.js";
import claimRoutes from "./claims/claim.routes.js";

config();

const app = express();
const PORT = process.env.PORT;

app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/posts", postRoutes);

app.use("/api/claims", claimRoutes);

connectDB();

app.use(errorHandler);

app.listen(PORT, () => {
  console.log("Server is running successfully" + " " + PORT);
});
