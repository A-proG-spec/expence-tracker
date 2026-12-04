
import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";

import {
  getUserProfile,
  updateUserProfile,
} from "./user.controller.js";

const router = Router();

router.use(authenticate);

router.get("/me", getUserProfile);
router.patch("/me", updateUserProfile);

export default router;
