
import { describe, it, expect, vi, beforeEach } from "vitest";

const {
  mockCreate,
  mockFindMany,
  mockFindFirst,
  mockUpdate,
  mockDelete,
} = vi.hoisted(() => ({
  mockCreate: vi.fn(),
  mockFindMany: vi.fn(),
  mockFindFirst: vi.fn(),
  mockUpdate: vi.fn(),
  mockDelete: vi.fn(),
}));

vi.mock("../../src/config/database.js", () => ({
  prisma: {
    transaction: {
      create: mockCreate,
      findMany: mockFindMany,
      findFirst: mockFindFirst,
      update: mockUpdate,
      delete: mockDelete,
    },
  },
}));

import {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
} from "../../src/modules/transactions/transaction.service.js";

describe("Transaction Service", () => {
  const userId = "user-123";

  const transactionData = {
    title: "Monthly salary",
    amount: 25000,
    type: "INCOME" as const,
    description: "December salary",
    date: new Date("2026-12-01"),
  };

  const mockTransaction = {
    id: "transaction-123",
    ...transactionData,
    userId,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createTransaction", () => {
    it("should create an income transaction", async () => {
      mockCreate.mockResolvedValue(mockTransaction);

      const result = await createTransaction(userId, transactionData);

      expect(mockCreate).toHaveBeenCalledWith({
        data: {
          ...transactionData,
          amount: transactionData.amount,
          userId,
        },
      });

      expect(result).toEqual(mockTransaction);
    });

    it("should create an expense transaction", async () => {
      const expense = {
        ...transactionData,
        type: "EXPENSE" as const,
      };

      mockCreate.mockResolvedValue({ ...mockTransaction, ...expense });

      const result = await createTransaction(userId, expense);

      expect(result.type).toBe("EXPENSE");
    });

    it("should reject an invalid transaction amount", async () => {
      await expect(
        createTransaction(userId, {
          ...transactionData,
          amount: -100,
        })
      ).rejects.toThrow("INVALID_TRANSACTION_AMOUNT");

      expect(mockCreate).not.toHaveBeenCalled();
    });

    it("should associate the transaction with the authenticated user", async () => {
      mockCreate.mockResolvedValue(mockTransaction);

      await createTransaction(userId, transactionData);

      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ userId }),
        })
      );
    });
  });

  describe("getTransactions", () => {
    it("should return all transactions belonging to a user", async () => {
      mockFindMany.mockResolvedValue([mockTransaction]);

      const result = await getTransactions(userId);

      expect(mockFindMany).toHaveBeenCalledWith({
        where: { userId },
        orderBy: { date: "desc" },
      });

      expect(result).toEqual([mockTransaction]);
    });

    it("should not return another user's transactions", async () => {
      mockFindMany.mockResolvedValue([]);

      const result = await getTransactions(userId);

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId },
        })
      );

      expect(result).toEqual([]);
    });

    it("should return an empty array when no transactions exist", async () => {
      mockFindMany.mockResolvedValue([]);

      const result = await getTransactions(userId);

      expect(result).toEqual([]);
    });
  });

  describe("getTransactionById", () => {
    it("should return a transaction belonging to the user", async () => {
      mockFindFirst.mockResolvedValue(mockTransaction);

      const result = await getTransactionById(
        userId,
        mockTransaction.id
      );

      expect(mockFindFirst).toHaveBeenCalledWith({
        where: {
          id: mockTransaction.id,
          userId,
        },
      });

      expect(result).toEqual(mockTransaction);
    });

    it("should reject when the transaction does not exist", async () => {
      mockFindFirst.mockResolvedValue(null);

      await expect(
        getTransactionById(userId, "missing-id")
      ).rejects.toThrow("TRANSACTION_NOT_FOUND");
    });
  });

  describe("updateTransaction", () => {
    it("should update an existing transaction", async () => {
      mockFindFirst.mockResolvedValue(mockTransaction);

      mockUpdate.mockResolvedValue({
        ...mockTransaction,
        title: "Updated salary",
      });

      const result = await updateTransaction(
        userId,
        mockTransaction.id,
        { title: "Updated salary" }
      );

      expect(mockUpdate).toHaveBeenCalledWith({
        where: { id: mockTransaction.id },
        data: { title: "Updated salary" },
      });

      expect(result.title).toBe("Updated salary");
    });

    it("should reject updating another user's transaction", async () => {
      mockFindFirst.mockResolvedValue(null);

      await expect(
        updateTransaction(userId, mockTransaction.id, {
          title: "Unauthorized update",
        })
      ).rejects.toThrow("TRANSACTION_NOT_FOUND");

      expect(mockUpdate).not.toHaveBeenCalled();
    });

    it("should reject an invalid update amount", async () => {
      mockFindFirst.mockResolvedValue(mockTransaction);

      await expect(
        updateTransaction(userId, mockTransaction.id, {
          amount: 0,
        })
      ).rejects.toThrow("INVALID_TRANSACTION_AMOUNT");

      expect(mockUpdate).not.toHaveBeenCalled();
    });
  });

  describe("deleteTransaction", () => {
    it("should delete an existing transaction", async () => {
      mockFindFirst.mockResolvedValue(mockTransaction);
      mockDelete.mockResolvedValue(mockTransaction);

      const result = await deleteTransaction(
        userId,
        mockTransaction.id
      );

      expect(mockDelete).toHaveBeenCalledWith({
        where: { id: mockTransaction.id },
      });

      expect(result).toEqual(mockTransaction);
    });

    it("should prevent deleting another user's transaction", async () => {
      mockFindFirst.mockResolvedValue(null);

      await expect(
        deleteTransaction(userId, mockTransaction.id)
      ).rejects.toThrow("TRANSACTION_NOT_FOUND");

      expect(mockDelete).not.toHaveBeenCalled();
    });
  });
});
