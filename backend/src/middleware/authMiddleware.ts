import { Request, Response, NextFunction, RequestHandler } from 'express';
import { verifyAccessToken, JwtPayload } from '../utils/jwt';

// Augment Express's global namespace so req.user is typed as JwtPayload
// This resolves TS2769 errors across all route files
declare global {
    namespace Express {
        interface User extends JwtPayload { }
    }
}

export interface AuthRequest extends Request {
    user?: JwtPayload;
}

export const authenticate: RequestHandler = (req, res, next): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        res.status(401).json({ message: 'No token provided' });
        return;
    }
    const token = authHeader.split(' ')[1];
    try {
        (req as AuthRequest).user = verifyAccessToken(token);
        next();
    } catch {
        res.status(401).json({ message: 'Invalid or expired token' });
    }
};

export const requireRole = (...roles: string[]): RequestHandler => {
    return (req, res, next): void => {
        const user = (req as AuthRequest).user;
        if (!user) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }
        if (!roles.includes(user.role)) {
            res.status(403).json({ message: 'Forbidden: insufficient permissions' });
            return;
        }
        next();
    };
};

/** Attaches req.user if a valid token is present — does NOT block if no token */
export const optionalAuth: RequestHandler = (req, _res, next): void => {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        try {
            (req as AuthRequest).user = verifyAccessToken(token);
        } catch {
            // Token invalid — continue as unauthenticated
        }
    }
    next();
};
