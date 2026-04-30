import { Router } from "express";
import { signup, login, getMe, updateCity, getCities, updateProfile, googleLogin } from "./auth.controller.js";
import { isAuth } from "../middlewares/isAuth.js";

const router: Router = Router();

router.post("/signup", signup);

router.post("/login", login);

router.post("/google", googleLogin);

router.get("/me", isAuth, getMe);

router.put("/city", isAuth, updateCity);

router.get("/cities", getCities);

router.put("/profile", isAuth, updateProfile);

export default router;
