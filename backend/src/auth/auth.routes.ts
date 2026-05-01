import { Router } from "express";
import { signup, login, getMe, updateCity, getCities, updateProfile, googleLogin } from "./auth.controller.js";
import { isAuth } from "../middlewares/isAuth.js";
import { authLimiter } from "../middlewares/rateLimiter.js";

const router: Router = Router();

router.post("/signup", authLimiter, signup);

router.post("/login", authLimiter, login);

router.post("/google", authLimiter, googleLogin);

router.get("/me", isAuth, getMe);

router.put("/city", isAuth, updateCity);

router.get("/cities", getCities);

router.put("/profile", isAuth, updateProfile);

export default router;
