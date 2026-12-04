
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
  TransactionValidationResult,
} from "./transaction.model.js";

const isValidType = (value: unknown): value is "INCOME" | "EXPENSE" => {
  return value === "INCOME" || value === "EXPENSE";
};

const isValidAmount = (value: unknown): value is number => {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0
  );
};

const isValidDate = (value: unknown): value is Date => {
  if (value instanceof Date) {
    return !Number.isNaN(value.getTime());
  }

  if (typeof value === "string") {
    return !Number.isNaN(new Date(value).getTime());
  }

  return false;
};

export const validateCreateTransaction = (
  body: unknown
): TransactionValidationResult<CreateTransactionInput> => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      success: false,
      errors: ["Request body must be an object"],
    };
  }

  const input = body as Record<string, unknown>;
  const errors: string[] = [];

  if (
    typeof input.title !== "string" ||
    input.title.trim().length === 0
  ) {
    errors.push("Title is required");
  }

  if (!isValidAmount(input.amount)) {
    errors.push("Amount must be a positive number");
  }

  if (!isValidType(input.type)) {
    errors.push("Type must be INCOME or EXPENSE");
  }

  if (
    input.description !== undefined &&
    typeof input.description !== "string"
  ) {
    errors.push("Description must be a string");
  }

  if (input.date !== undefined && !isValidDate(input.date)) {
    errors.push("Date must be a valid date");
  }

  if (errors.length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      title: (input.title as string).trim(),
      amount: input.amount as number,
      type: input.type as "INCOME" | "EXPENSE",
      ...(input.description !== undefined && {
        description: input.description as string,
      }),
      ...(input.date !== undefined && {
        date: new Date(input.date as string | Date),
      }),
    },
  };
};

export const validateUpdateTransaction = (
  body: unknown
): TransactionValidationResult<UpdateTransactionInput> => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      success: false,
      errors: ["Request body must be an object"],
    };
  }

  const input = body as Record<string, unknown>;
  const errors: string[] = [];
  const data: UpdateTransactionInput = {};

  const allowedFields = [
    "title",
    "amount",
    "type",
    "description",
    "date",
  ];

  const suppliedFields = Object.keys(input);

  if (suppliedFields.length === 0) {
    errors.push("At least one field is required");
  }

  for (const field of suppliedFields) {
    if (!allowedFields.includes(field)) {
      errors.push(`Field '${field}' cannot be updated`);
    }
  }

  if (input.title !== undefined) {
    if (
      typeof input.title !== "string" ||
      input.title.trim().length === 0
    ) {
      errors.push("Title must not be empty");
    } else {
      data.title = input.title.trim();
    }
  }

  if (input.amount !== undefined) {
    if (!isValidAmount(input.amount)) {
      errors.push("Amount must be a positive number");
    } else {
      data.amount = input.amount;
    }
  }

  if (input.type !== undefined) {
    if (!isValidType(input.type)) {
      errors.push("Type must be INCOME or EXPENSE");
    } else {
      data.type = input.type;
    }
  }

  if (input.description !== undefined) {
    if (
      input.description !== null &&
      typeof input.description !== "string"
    ) {
      errors.push("Description must be a string or null");
    } else {
      data.description = input.description as string | null;
    }
  }

  if (input.date !== undefined) {
    if (!isValidDate(input.date)) {
      errors.push("Date must be a valid date");
    } else {
      data.date = new Date(input.date as string | Date);
    }
  }

  if (errors.length > 0) {
    return { success: false, errors };
  }

  return { success: true, data };
};
