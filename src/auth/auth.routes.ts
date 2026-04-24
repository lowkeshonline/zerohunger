import { Router } from "express";
import { signup, login, getMe } from "./auth.controller.js";
import { isAuth } from "../middlewares/isAuth.js";

const router: Router = Router();

router.post("/signup", signup);

router.post("/login", login);

router.get("/me", isAuth, getMe);

export default router;
