
import type { Request, Response } from "express";
import {
    validateLogin,
    validateRegister,
} from "./auth.validation.js";
import {
    loginUser,
    registerUser, getUserById
} from "./auth.service.js";

export const register = async (req: Request, res: Response) => {
    const validation = validateRegister(req.body);

    if (validation.error || !validation.data) {
        return res.status(400).json({
            success: false,
            message: validation.error,
        });
    }

    try {
        const result = await registerUser(validation.data);

        return res.status(201).json({
            success: true,
            message: "Account created successfully",
            data: result,
        });
    } catch (error) {
        if (error instanceof Error && error.message === "EMAIL_ALREADY_EXISTS") {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists",
            });
        }

        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong during registration",
        });
    }
};

export const login = async (req: Request, res: Response) => {
    const validation = validateLogin(req.body);

    if (validation.error || !validation.data) {
        return res.status(400).json({
            success: false,
            message: validation.error,
        });
    }

    try {
        const result = await loginUser(validation.data);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result,
        });
    } catch (error) {
        if (error instanceof Error && error.message === "INVALID_CREDENTIALS") {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong during login",
        });
    }
};

export const getMe = async (_req: Request, res: Response) => {
    try {
        const user = await getUserById(res.locals.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        console.error("Get profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not retrieve user profile",
        });
    }
};