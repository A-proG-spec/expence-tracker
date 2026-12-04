
import type { Request, Response } from "express";

import {
  createTransaction as createTransactionService,
  getTransactions as getTransactionsService,
  getTransactionById as getTransactionByIdService,
  updateTransaction as updateTransactionService,
  deleteTransaction as deleteTransactionService,
} from "./transaction.service.js";

import {
  validateCreateTransaction,
  validateUpdateTransaction,
} from "./transaction.validation.js";

export const createTransaction = async (
  req: Request,
  res: Response
) => {
  const validation = validateCreateTransaction(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.errors,
    });
  }

  try {
    const transaction = await createTransactionService(
      res.locals.userId,
      validation.data!
    );

    return res.status(201).json({
      success: true,
      message: "Transaction created successfully",
      data: transaction,
    });
  } catch (error) {
    console.error("Create transaction error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create transaction",
    });
  }
};

export const getTransactions = async (
  _req: Request,
  res: Response
) => {
  try {
    const transactions = await getTransactionsService(
      res.locals.userId
    );

    return res.status(200).json({
      success: true,
      data: transactions,
    });
  } catch (error) {
    console.error("Get transactions error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve transactions",
    });
  }
};

export const getTransactionById = async (
  req: Request,
  res: Response
) => {
  try {
    const transaction = await getTransactionByIdService(
      res.locals.userId,
      String(req.params.id)
    );

    return res.status(200).json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "TRANSACTION_NOT_FOUND"
    ) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    console.error("Get transaction error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve transaction",
    });
  }
};

export const updateTransaction = async (
  req: Request,
  res: Response
) => {
  const validation = validateUpdateTransaction(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.errors,
    });
  }

  try {
    const transaction = await updateTransactionService(
      res.locals.userId,
      String(req.params.id),
      validation.data!
    );

    return res.status(200).json({
      success: true,
      message: "Transaction updated successfully",
      data: transaction,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "TRANSACTION_NOT_FOUND"
    ) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    if (
      error instanceof Error &&
      error.message === "INVALID_TRANSACTION_AMOUNT"
    ) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a positive number",
      });
    }

    console.error("Update transaction error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update transaction",
    });
  }
};

export const deleteTransaction = async (
  req: Request,
  res: Response
) => {
  try {
    await deleteTransactionService(
      res.locals.userId,
      String(req.params.id)
    );

    return res.status(200).json({
      success: true,
      message: "Transaction deleted successfully",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "TRANSACTION_NOT_FOUND"
    ) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    console.error("Delete transaction error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete transaction",
    });
  }
};
