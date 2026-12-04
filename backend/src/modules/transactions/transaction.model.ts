
import type { TransactionType } from "../../generated/prisma/enums.js";

export interface CreateTransactionInput {
  title: string;
  amount: number;
  type: TransactionType;
  description?: string;
  date?: Date;
}

export interface UpdateTransactionInput {
  title?: string;
  amount?: number;
  type?: TransactionType;
  description?: string | null;
  date?: Date;
}

export interface TransactionValidationResult<T> {
  success: boolean;
  data?: T;
  errors?: string[];
}
