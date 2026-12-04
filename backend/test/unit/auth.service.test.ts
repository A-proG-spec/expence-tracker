
import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockFindUnique, mockCreate, mockHash, mockCompare, mockSign } =
  vi.hoisted(() => ({
    mockFindUnique: vi.fn(),
    mockCreate: vi.fn(),
    mockHash: vi.fn(),
    mockCompare: vi.fn(),
    mockSign: vi.fn(),
  }));

vi.mock("../../src/config/database.js", () => ({
  prisma: {
    user: {
      findUnique: mockFindUnique,
      create: mockCreate,
    },
  },
}));

vi.mock("bcrypt", () => ({
  default: {
    hash: mockHash,
    compare: mockCompare,
  },
}));

vi.mock("jsonwebtoken", () => ({
  default: {
    sign: mockSign,
  },
}));

import { registerUser, loginUser } from "../../src/modules/auth/auth.service.js";

describe("Authentication Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSign.mockReturnValue("test-jwt-token");
  });

  describe("registerUser", () => {
    it("should register a new user successfully", async () => {
      mockFindUnique.mockResolvedValue(null);
      mockHash.mockResolvedValue("hashed-password");

      mockCreate.mockResolvedValue({
        id: "user-123",
        name: "Test User",
        email: "test@example.com",
        createdAt: new Date(),
      });

      const result = await registerUser({
        name: "Test User",
        email: "test@example.com",
        password: "Password123",
      });

      expect(mockFindUnique).toHaveBeenCalledWith({
        where: { email: "test@example.com" },
      });

      expect(mockHash).toHaveBeenCalledWith(
        "Password123",
        expect.any(Number)
      );

      expect(mockCreate).toHaveBeenCalled();

      expect(result.user.email).toBe("test@example.com");
      expect(result.token).toBe("test-jwt-token");
    });

    it("should reject an already registered email", async () => {
      mockFindUnique.mockResolvedValue({
        id: "existing-user",
        email: "test@example.com",
      });

      await expect(
        registerUser({
          name: "Test User",
          email: "test@example.com",
          password: "Password123",
        })
      ).rejects.toThrow("EMAIL_ALREADY_EXISTS");

      expect(mockCreate).not.toHaveBeenCalled();
    });
  });

  describe("loginUser", () => {
    it("should login successfully with correct credentials", async () => {
      mockFindUnique.mockResolvedValue({
        id: "user-123",
        name: "Test User",
        email: "test@example.com",
        password: "hashed-password",
        createdAt: new Date(),
      });

      mockCompare.mockResolvedValue(true);

      const result = await loginUser({
        email: "test@example.com",
        password: "Password123",
      });

      expect(mockCompare).toHaveBeenCalledWith(
        "Password123",
        "hashed-password"
      );

      expect(result.user.email).toBe("test@example.com");
      expect(result.token).toBe("test-jwt-token");
    });

    it("should reject an unknown email", async () => {
      mockFindUnique.mockResolvedValue(null);

      await expect(
        loginUser({
          email: "unknown@example.com",
          password: "Password123",
        })
      ).rejects.toThrow("INVALID_CREDENTIALS");
    });

    it("should reject an incorrect password", async () => {
      mockFindUnique.mockResolvedValue({
        id: "user-123",
        name: "Test User",
        email: "test@example.com",
        password: "hashed-password",
        createdAt: new Date(),
      });

      mockCompare.mockResolvedValue(false);

      await expect(
        loginUser({
          email: "test@example.com",
          password: "WrongPassword",
        })
      ).rejects.toThrow("INVALID_CREDENTIALS");
    });
  });
});
