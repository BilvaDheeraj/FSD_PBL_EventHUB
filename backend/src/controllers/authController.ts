import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { createError } from '../middleware/errorHandler';

export const register = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, email, password, collegeId, role } = req.body;
        if (!name?.trim()) return next(createError(400, 'Name is required'));
        if (!email?.trim()) return next(createError(400, 'Email is required'));
        if (!password || password.length < 6) return next(createError(400, 'Password must be at least 6 characters'));

        const existing = await User.findOne({ email: email.toLowerCase().trim() });
        if (existing) return next(createError(400, 'Email already in use'));

        const validRoles = ['participant', 'organizer'];
        const userRole = validRoles.includes(role) ? role : 'participant';

        const hashed = await bcrypt.hash(password, 12);
        const user = await User.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password: hashed,
            role: userRole,
            collegeId: collegeId || null,
        });

        const access = signAccessToken({ userId: user._id.toString(), role: user.role, email: user.email });
        const refresh = signRefreshToken({ userId: user._id.toString(), role: user.role, email: user.email });
        await User.findByIdAndUpdate(user._id, { refreshToken: refresh });

        res.status(201).json({
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                collegeId: user.collegeId?.toString() || null,
                createdAt: user.createdAt,
            },
            access,
            refresh,
        });
    } catch (err) {
        next(err);
    }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: email?.toLowerCase().trim() });
        if (!user || !user.password) return next(createError(401, 'Invalid credentials'));

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return next(createError(401, 'Invalid credentials'));

        const access = signAccessToken({ userId: user._id.toString(), role: user.role, email: user.email });
        const refresh = signRefreshToken({ userId: user._id.toString(), role: user.role, email: user.email });
        await User.findByIdAndUpdate(user._id, { refreshToken: refresh });

        res.json({
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                collegeId: user.collegeId?.toString() || null,
            },
            access,
            refresh,
        });
    } catch (err) {
        next(err);
    }
};

export const refreshTokens = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { refresh } = req.body;
        if (!refresh) return next(createError(400, 'Refresh token required'));
        const payload = verifyRefreshToken(refresh);
        const user = await User.findById(payload.userId);
        if (!user || user.refreshToken !== refresh) return next(createError(401, 'Invalid refresh token'));

        const newAccess = signAccessToken({ userId: user._id.toString(), role: user.role, email: user.email });
        const newRefresh = signRefreshToken({ userId: user._id.toString(), role: user.role, email: user.email });
        await User.findByIdAndUpdate(user._id, { refreshToken: newRefresh });

        res.json({ access: newAccess, refresh: newRefresh });
    } catch (err) {
        next(err);
    }
};

export const logout = async (req: Request, res: Response, _next: NextFunction) => {
    try {
        const { refresh } = req.body;
        if (refresh) {
            const payload = verifyRefreshToken(refresh);
            await User.findByIdAndUpdate(payload.userId, { refreshToken: null }).catch(() => { });
        }
        res.json({ message: 'Logged out' });
    } catch {
        res.json({ message: 'Logged out' });
    }
};

export const googleCallback = async (req: Request, res: Response) => {
    const user = req.user as any;
    if (!user) return res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);

    const userId = user.userId ?? user.id;
    const userRole = user.role;
    const userEmail = user.email;

    const access = signAccessToken({ userId, role: userRole, email: userEmail });
    const refresh = signRefreshToken({ userId, role: userRole, email: userEmail });
    await User.findByIdAndUpdate(userId, { refreshToken: refresh });

    res.redirect(`${process.env.FRONTEND_URL}/auth/callback?access=${access}&refresh=${refresh}`);
};
