import { env } from '../../config/env.js';
import { UnauthorizedError } from '../../shared/errors/app-error.js';
import { generateSessionToken, verifyAccessCode } from '../../shared/utils/hash.js';
import { authRepository } from './auth.repository.js';

export const authService = {
  async loginWithAccessCode(accessCode: string) {
    const activeUsers = await authRepository.findActiveUsers();
    const matchedUser = activeUsers.find((u) => verifyAccessCode(accessCode, u.accessCodeHash));

    if (!matchedUser) {
      throw new UnauthorizedError('Mã truy cập không chính xác.', 'INVALID_CREDENTIALS');
    }

    const { rawToken, tokenHash } = generateSessionToken();
    const expiresAt = new Date(Date.now() + env.SESSION_TTL_HOURS * 60 * 60 * 1000);

    const [, updatedUser] = await authRepository.createSessionAndRecordLogin(
      matchedUser.id,
      tokenHash,
      expiresAt
    );

    return {
      rawToken,
      expiresAt,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        career_direction: updatedUser.careerDirection,
        last_login_at: updatedUser.lastLoginAt,
      },
    };
  },

  async logout(sessionId: string) {
    await authRepository.revokeSession(sessionId);
    return { logged_out: true };
  },

  async getCurrentOwner(userId: string) {
    const user = await authRepository.findUserById(userId);
    if (!user || user.status !== 'active') {
      throw new UnauthorizedError('Tài khoản không khả dụng.');
    }
    return {
      id: user.id,
      email: user.email,
      career_direction: user.careerDirection,
      last_login_at: user.lastLoginAt,
    };
  },
};
