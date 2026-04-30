import { Router } from "express";
import { isAuth } from "../middlewares/isAuth.js";
import {
  createClaim,
  approveClaim,
  rejectClaim,
  getClaims,
} from "./claim.controller.js";

const router: Router = Router();

router.post("/", isAuth, createClaim);

router.get("/", isAuth, getClaims);

router.patch("/approve", isAuth, approveClaim);

router.patch("/reject", isAuth, rejectClaim);

export default router;
