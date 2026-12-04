
import type { Request, Response } from "express";

import { AppError } from "../../middleware/error.middleware.js";

import {
  getUserProfile as getUserProfileService,
  updateUserProfile as updateUserProfileService,
} from "./user.service.js";

import { validateUpdateUser } from "./user.validation.js";

export const getUserProfile = async (
  _req: Request,
  res: Response
) => {
  const user = await getUserProfileService(res.locals.userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return res.status(200).json({
    success: true,
    data: user,
  });
};

export const updateUserProfile = async (
  req: Request,
  res: Response
) => {
  const validation = validateUpdateUser(req.body);

  if (!validation.success || !validation.data) {
    throw new AppError(
      validation.errors?.join(", ") || "Validation failed",
      400
    );
  }

  const user = await updateUserProfileService(
    res.locals.userId,
    validation.data
  );

  return res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data: user,
  });
};
