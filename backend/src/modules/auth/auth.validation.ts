
import type { Request } from "express";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export const validateRegister = (
  body: Request["body"]
): { data?: RegisterInput; error?: string } => {
  const { name, email, password } = body;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return { error: "Name, email, and password are required" };
  }

  if (name.trim().length < 2) {
    return { error: "Name must contain at least 2 characters" };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return { error: "Please provide a valid email address" };
  }

  if (password.length < 8) {
    return { error: "Password must contain at least 8 characters" };
  }

  return {
    data: {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    },
  };
};

export const validateLogin = (
  body: Request["body"]
): { data?: LoginInput; error?: string } => {
  const { email, password } = body;

  if (typeof email !== "string" || typeof password !== "string") {
    return { error: "Email and password are required" };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return { error: "Please provide a valid email address" };
  }

  if (!password) {
    return { error: "Password is required" };
  }

  return {
    data: {
      email: email.trim().toLowerCase(),
      password,
    },
  };
};
