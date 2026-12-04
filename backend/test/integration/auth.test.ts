
import "dotenv/config";
import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import app from "../../src/app.js";
import { prisma } from "../../src/config/database.js";

const email = `integration-${Date.now()}@example.com`;
const password = "SecurePassword123";

let token = "";

describe("Authentication API Integration", () => {
  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email },
    });

    await prisma.$disconnect();
  });

  describe("POST /api/auth/register", () => {
    it("should reject invalid registration data", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "A",
          email: "invalid",
          password: "123",
        });

      expect(response.status).toBe(400);
    });

    it("should register a new user", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Integration User",
          email,
          password,
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(email);
      expect(response.body.data.user.password).toBeUndefined();

      expect(response.body.data.token).toBeDefined();

      token = response.body.data.token;
    });

    it("should reject duplicate registration", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Integration User",
          email,
          password,
        });

      expect(response.status).toBe(409);
    });
  });

  describe("POST /api/auth/login", () => {
    it("should reject incorrect credentials", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email,
          password: "WrongPassword123",
        });

      expect(response.status).toBe(401);
    });

    it("should login successfully", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email,
          password,
        });

      expect(response.status).toBe(200);
      expect(response.body.data.token).toBeDefined();

      token = response.body.data.token;
    });
  });

  describe("GET /api/auth/me", () => {
    it("should reject requests without a token", async () => {
      const response = await request(app)
        .get("/api/auth/me");

      expect(response.status).toBe(401);
    });

    it("should reject an invalid token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer invalid-token");

      expect(response.status).toBe(401);
    });

    it("should return the authenticated user's profile", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.email).toBe(email);
    });
  });
});
