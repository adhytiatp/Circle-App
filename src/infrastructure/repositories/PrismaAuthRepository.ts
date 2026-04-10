import type { AuthRepository } from "../../domain/repositories/AuthRepository";
import { prisma } from "../database/prisma";

export class PrismaAuthRepository implements AuthRepository {
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  async findByEmailOrUsername(value: string) {
    return prisma.user.findFirst({
      where: {
        OR: [{ email: value }, { username: value }],
      },
    });
  }

  async createUser(data: {
    username: string;
    full_name: string;
    email: string;
    password: string;
  }) {
    return prisma.user.create({ data });
  }

  async updatePasswordById(userId: number, hashedPassword: string) {
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
  }
}
