
import { prisma } from "../../config/database.js";
import type { UpdateUserInput } from "./user.model.js";

const userSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const getUserProfile = async (userId: string) => {
  return prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: userSelect,
  });
};

export const updateUserProfile = async (
  userId: string,
  input: UpdateUserInput
) => {
  return prisma.user.update({
    where: {
      id: userId,
    },
    data: input,
    select: userSelect,
  });
};
