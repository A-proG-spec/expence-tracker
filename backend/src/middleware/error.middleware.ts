
import type {
  ErrorRequestHandler,
  RequestHandler,
} from "express";

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);

    this.name = "AppError";
    this.statusCode = statusCode;

    Error.captureStackTrace(this, this.constructor);
  }
}

const getPrismaErrorCode = (error: unknown): string | undefined => {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }

  return undefined;
};

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404));
};

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next
) => {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = 500;
  let message = "Internal server error";

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  } else {
    const prismaCode = getPrismaErrorCode(error);

    if (prismaCode === "P2002") {
      statusCode = 409;
      message = "A record with this value already exists";
    } else if (prismaCode === "P2025") {
      statusCode = 404;
      message = "Requested resource was not found";
    } else if (prismaCode === "P2003") {
      statusCode = 400;
      message = "The request references an invalid related record";
    } else if (error instanceof Error) {
      console.error("Unhandled error:", error);
    } else {
      console.error("Unknown error:", error);
    }
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};
