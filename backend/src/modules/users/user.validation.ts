
import type {
  UpdateUserInput,
  UserValidationResult,
} from "./user.model.js";

export const validateUpdateUser = (
  body: unknown
): UserValidationResult => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      success: false,
      errors: ["Request body must be an object"],
    };
  }

  const input = body as Record<string, unknown>;
  const errors: string[] = [];
  const data: UpdateUserInput = {};

  const allowedFields = ["name", "email"];
  const suppliedFields = Object.keys(input);

  if (suppliedFields.length === 0) {
    errors.push("At least one field is required");
  }

  for (const field of suppliedFields) {
    if (!allowedFields.includes(field)) {
      errors.push(`Field '${field}' cannot be updated`);
    }
  }

  if (input.name !== undefined) {
    if (
      typeof input.name !== "string" ||
      input.name.trim().length < 2 ||
      input.name.trim().length > 100
    ) {
      errors.push("Name must contain between 2 and 100 characters");
    } else {
      data.name = input.name.trim();
    }
  }

  if (input.email !== undefined) {
    if (
      typeof input.email !== "string" ||
      input.email.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())
    ) {
      errors.push("Please provide a valid email address");
    } else {
      data.email = input.email.trim().toLowerCase();
    }
  }

  if (errors.length > 0) {
    return {
      success: false,
      errors,
    };
  }

  return {
    success: true,
    data,
  };
};
