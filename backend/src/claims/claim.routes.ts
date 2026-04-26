import { Router } from "express";
import { isAuth } from "../middlewares/isAuth.js";
import {
  createClaim,
  approveClaim,
  rejectClaim,
  getClaims,
} from "./claim.controller.js";

const router: Router = Router();

// Receiver creates a claim on a food post
router.post("/", isAuth, createClaim);

// Both Donors and Receivers view their relevant claims
router.get("/", isAuth, getClaims);

// Donor approves a specific claim by ID (?id=claimId)
router.patch("/approve", isAuth, approveClaim);

// Donor rejects a specific claim by ID (?id=claimId)
router.patch("/reject", isAuth, rejectClaim);

export default router;
