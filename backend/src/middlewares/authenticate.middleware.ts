import { type NextFunction, type Request, type Response } from 'express';
import { prisma } from '../config/database.js';
import { hashSessionToken } from '../shared/utils/hash.js';
import { UnauthorizedError } from '../shared/errors/app-error.js';

export const SESSION_COOKIE_NAME = 'portfolio_session';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string | null;
        careerDirection: string | null;
      };
      sessionId?: string;
    }
  }
}

export async function authenticateMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const rawToken = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    if (!rawToken) {
      throw new UnauthorizedError('Phiên đăng nhập không hợp lệ hoặc đã hết hạn');
    }

    const tokenHash = hashSessionToken(rawToken);
    const session = await prisma.authSession.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            careerDirection: true,
            status: true,
          },
        },
      },
    });

    if (
      !session ||
      session.revokedAt !== null ||
      session.expiresAt <= new Date() ||
      session.user.status !== 'active'
    ) {
      throw new UnauthorizedError('Phiên đăng nhập không hợp lệ hoặc đã hết hạn');
    }

    req.user = {
      id: session.user.id,
      email: session.user.email,
      careerDirection: session.user.careerDirection,
    };
    req.sessionId = session.id;

    // Best-effort update of last_used_at without blocking request
    void prisma.authSession
      .update({
        where: { id: session.id },
        data: { lastUsedAt: new Date() },
      })
      .catch(() => {});

    next();
  } catch (err) {
    next(err);
  }
}
