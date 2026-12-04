
import { prisma } from "../../config/database.js";
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
} from "./transaction.model.js";

const validateAmount = (amount: number): void => {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("INVALID_TRANSACTION_AMOUNT");
  }
};

export const createTransaction = async (
  userId: string,
  input: CreateTransactionInput
) => {
  validateAmount(input.amount);

  return prisma.transaction.create({
    data: {
      ...input,
      amount: input.amount,
      userId,
    },
  });
};

export const getTransactions = async (userId: string) => {
  return prisma.transaction.findMany({
    where: { userId },
    orderBy: { date: "desc" },
  });
};

export const getTransactionById = async (
  userId: string,
  transactionId: string
) => {
  const transaction = await prisma.transaction.findFirst({
    where: {
      id: transactionId,
      userId,
    },
  });

  if (!transaction) {
    throw new Error("TRANSACTION_NOT_FOUND");
  }

  return transaction;
};

export const updateTransaction = async (
  userId: string,
  transactionId: string,
  input: UpdateTransactionInput
) => {
  if (input.amount !== undefined) {
    validateAmount(input.amount);
  }

  const existingTransaction = await prisma.transaction.findFirst({
    where: {
      id: transactionId,
      userId,
    },
  });

  if (!existingTransaction) {
    throw new Error("TRANSACTION_NOT_FOUND");
  }

  return prisma.transaction.update({
    where: { id: transactionId },
    data: input,
  });
};

export const deleteTransaction = async (
  userId: string,
  transactionId: string
) => {
  const existingTransaction = await prisma.transaction.findFirst({
    where: {
      id: transactionId,
      userId,
    },
  });

  if (!existingTransaction) {
    throw new Error("TRANSACTION_NOT_FOUND");
  }

  return prisma.transaction.delete({
    where: { id: transactionId },
  });
};
