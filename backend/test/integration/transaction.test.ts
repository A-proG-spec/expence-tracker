
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";

import app from "../../src/app.js";
import { prisma } from "../../src/config/database.js";

describe("Transaction API Integration", () => {
  const jwtSecret = process.env.JWT_ACCESS_SECRET;

  if (!jwtSecret) {
    throw new Error("JWT_ACCESS_SECRET is not defined");
  }

  const emailA = `transaction-a-${Date.now()}@test.com`;
  const emailB = `transaction-b-${Date.now()}@test.com`;

  let userAId: string;
  let userBId: string;
  let tokenA: string;
  let tokenB: string;
  let transactionId: string;

  const transactionData = {
    title: "Monthly salary",
    amount: 25000,
    type: "INCOME",
    description: "December salary",
    date: "2026-12-01T00:00:00.000Z",
  };

  beforeAll(async () => {
    const userA = await prisma.user.create({
      data: {
        name: "Transaction Test User A",
        email: emailA,
        password: "test-password-hash",
      },
    });

    const userB = await prisma.user.create({
      data: {
        name: "Transaction Test User B",
        email: emailB,
        password: "test-password-hash",
      },
    });

    userAId = userA.id;
    userBId = userB.id;

    tokenA = jwt.sign({ sub: userA.id }, jwtSecret, {
      expiresIn: "15m",
    });

    tokenB = jwt.sign({ sub: userB.id }, jwtSecret, {
      expiresIn: "15m",
    });
  });

  afterAll(async () => {
    if (userAId) {
      await prisma.user.deleteMany({
        where: { id: userAId },
      });
    }

    if (userBId) {
      await prisma.user.deleteMany({
        where: { id: userBId },
      });
    }

    await prisma.$disconnect();
  });

  describe("POST /api/transactions", () => {
    it("should create an income transaction", async () => {
      const response = await request(app)
        .post("/api/transactions")
        .set("Authorization", `Bearer ${tokenA}`)
        .send(transactionData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(transactionData.title);
      expect(response.body.data.type).toBe("INCOME");
      expect(response.body.data.userId).toBe(userAId);

      transactionId = response.body.data.id;
    });

    it("should create an expense transaction", async () => {
      const response = await request(app)
        .post("/api/transactions")
        .set("Authorization", `Bearer ${tokenA}`)
        .send({
          title: "Food",
          amount: 500,
          type: "EXPENSE",
        });

      expect(response.status).toBe(201);
      expect(response.body.data.type).toBe("EXPENSE");
    });

    it("should reject unauthenticated requests", async () => {
      const response = await request(app)
        .post("/api/transactions")
        .send(transactionData);

      expect(response.status).toBe(401);
    });

    it("should reject invalid transaction data", async () => {
      const response = await request(app)
        .post("/api/transactions")
        .set("Authorization", `Bearer ${tokenA}`)
        .send({
          title: "",
          amount: -100,
          type: "INVALID",
        });

      expect(response.status).toBe(400);
    });
  });

  describe("GET /api/transactions", () => {
    it("should return only the authenticated user's transactions", async () => {
      const response = await request(app)
        .get("/api/transactions")
        .set("Authorization", `Bearer ${tokenA}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      for (const transaction of response.body.data) {
        expect(transaction.userId).toBe(userAId);
      }
    });

    it("should not expose another user's transactions", async () => {
      const response = await request(app)
        .get("/api/transactions")
        .set("Authorization", `Bearer ${tokenB}`);

      expect(response.status).toBe(200);

      expect(
        response.body.data.some(
          (transaction: { userId: string }) =>
            transaction.userId === userAId
        )
      ).toBe(false);
    });
  });

  describe("GET /api/transactions/:id", () => {
    it("should return a transaction belonging to the user", async () => {
      const response = await request(app)
        .get(`/api/transactions/${transactionId}`)
        .set("Authorization", `Bearer ${tokenA}`);

      expect(response.status).toBe(200);
      expect(response.body.data.id).toBe(transactionId);
    });

    it("should return 404 when the transaction does not exist", async () => {
      const response = await request(app)
        .get("/api/transactions/00000000-0000-4000-8000-000000000000")
        .set("Authorization", `Bearer ${tokenA}`);

      expect(response.status).toBe(404);
    });

    it("should prevent accessing another user's transaction", async () => {
      const response = await request(app)
        .get(`/api/transactions/${transactionId}`)
        .set("Authorization", `Bearer ${tokenB}`);

      expect(response.status).toBe(404);
    });
  });

  describe("PATCH /api/transactions/:id", () => {
    it("should update an existing transaction", async () => {
      const response = await request(app)
        .patch(`/api/transactions/${transactionId}`)
        .set("Authorization", `Bearer ${tokenA}`)
        .send({
          title: "Updated salary",
        });

      expect(response.status).toBe(200);
      expect(response.body.data.title).toBe("Updated salary");
    });

    it("should reject invalid update data", async () => {
      const response = await request(app)
        .patch(`/api/transactions/${transactionId}`)
        .set("Authorization", `Bearer ${tokenA}`)
        .send({
          amount: -500,
        });

      expect(response.status).toBe(400);
    });

    it("should prevent updating another user's transaction", async () => {
      const response = await request(app)
        .patch(`/api/transactions/${transactionId}`)
        .set("Authorization", `Bearer ${tokenB}`)
        .send({
          title: "Unauthorized update",
        });

      expect(response.status).toBe(404);
    });
  });

  describe("DELETE /api/transactions/:id", () => {
    it("should prevent deleting another user's transaction", async () => {
      const response = await request(app)
        .delete(`/api/transactions/${transactionId}`)
        .set("Authorization", `Bearer ${tokenB}`);

      expect(response.status).toBe(404);
    });

    it("should delete an existing transaction", async () => {
      const response = await request(app)
        .delete(`/api/transactions/${transactionId}`)
        .set("Authorization", `Bearer ${tokenA}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});
