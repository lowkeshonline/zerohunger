import { Router } from "express";
import { isAuth } from "../middlewares/isAuth.js";
import {
  createPost,
  editPost,
  getPosts,
  deletePost,
  completePost,
} from "./post.controller.js";

const router: Router = Router();

router.post("/", isAuth, createPost);

router.get("/", isAuth, getPosts);

router.patch("/", isAuth, editPost);

router.delete("/", isAuth, deletePost);

router.patch("/complete", isAuth, completePost);

export default router;
