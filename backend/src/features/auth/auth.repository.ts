import { prisma } from '../../config/database.js';

export const authRepository = {
  findActiveUsers() {
    return prisma.user.findMany({
      where: { status: 'active' },
      select: {
        id: true,
        email: true,
        accessCodeHash: true,
        careerDirection: true,
        lastLoginAt: true,
      },
    });
  },

  findUserById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        careerDirection: true,
        lastLoginAt: true,
        status: true,
      },
    });
  },

  async createSessionAndRecordLogin(userId: string, tokenHash: string, expiresAt: Date) {
    return prisma.$transaction([
      prisma.authSession.create({
        data: { userId, tokenHash, expiresAt },
      }),
      prisma.user.update({
        where: { id: userId },
        data: { lastLoginAt: new Date() },
        select: { id: true, email: true, careerDirection: true, lastLoginAt: true },
      }),
    ]);
  },

  revokeSession(sessionId: string) {
    return prisma.authSession.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() },
    });
  },
};
