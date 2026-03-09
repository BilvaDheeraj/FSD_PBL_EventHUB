import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import College from '../models/College';
import User from '../models/User';
import Event from '../models/Event';
import Registration from '../models/Registration';
import { AuthRequest } from '../middleware/authMiddleware';
import { createError } from '../middleware/errorHandler';

export const listColleges = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const colleges = await College.find().sort({ name: 1 }).lean();
        const mapped = colleges.map((c: any) => ({ ...c, id: c._id.toString() }));
        res.json(mapped);
    } catch (err) {
        next(err);
    }
};

export const createCollege = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, domain, logoUrl, city } = req.body;
        const college = await College.create({ name, domain, logoUrl, city });
        res.status(201).json({ ...college.toObject(), id: college._id.toString() });
    } catch (err) {
        next(err);
    }
};

export const updateCollege = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const college = await College.findByIdAndUpdate(id, req.body, { new: true }).lean() as any;
        if (!college) return next(createError(404, 'College not found'));
        res.json({ ...college, id: college._id.toString() });
    } catch (err) {
        next(err);
    }
};

export const getMe = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const user = await User.findById(req.user!.userId)
            .select('-password -refreshToken')
            .populate('collegeId')
            .lean() as any;
        if (!user) return next(createError(404, 'User not found'));
        res.json({ ...user, id: user._id.toString(), college: user.collegeId });
    } catch (err) {
        next(err);
    }
};

export const updateMe = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { name, avatar, collegeId } = req.body;
        const user = await User.findByIdAndUpdate(
            req.user!.userId,
            { name, avatar, collegeId: collegeId ? new mongoose.Types.ObjectId(collegeId) : null },
            { new: true }
        ).select('-password -refreshToken').lean() as any;
        res.json({ ...user, id: user._id.toString() });
    } catch (err) {
        next(err);
    }
};

export const getAdminAnalytics = async (_req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const [totalUsers, totalEvents, totalRegistrations, totalColleges] = await Promise.all([
            User.countDocuments(),
            Event.countDocuments({ isActive: true }),
            Registration.countDocuments({ status: 'going' }),
            College.countDocuments(),
        ]);

        const recentEvents = await Event.find({ isActive: true })
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('organizerId', 'name')
            .lean() as any[];

        // Get registration counts for recent events
        const eventIds = recentEvents.map(e => e._id);
        const regCounts = await Registration.aggregate([
            { $match: { eventId: { $in: eventIds } } },
            { $group: { _id: '$eventId', count: { $sum: 1 } } },
        ]);
        const regCountMap = new Map(regCounts.map((r: any) => [r._id.toString(), r.count]));

        const enrichedEvents = recentEvents.map(e => ({
            ...e,
            id: e._id.toString(),
            organizer: e.organizerId,
            organizerId: e.organizerId ? { ...e.organizerId, id: e.organizerId._id?.toString() || e.organizerId.toString() } : null,
            _count: { registrations: regCountMap.get(e._id.toString()) || 0 },
        }));

        res.json({ totalUsers, totalEvents, totalRegistrations, totalColleges, recentEvents: enrichedEvents });
    } catch (err) {
        next(err);
    }
};

export const adminListEvents = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const events = await Event.find()
            .sort({ createdAt: -1 })
            .populate('organizerId', 'name email')
            .populate('collegeId')
            .lean() as any[];

        const eventIds = events.map(e => e._id);
        const regCounts = await Registration.aggregate([
            { $match: { eventId: { $in: eventIds } } },
            { $group: { _id: '$eventId', count: { $sum: 1 } } },
        ]);
        const regCountMap = new Map(regCounts.map((r: any) => [r._id.toString(), r.count]));

        const mapped = events.map(e => ({
            ...e,
            id: e._id.toString(),
            organizer: e.organizerId,
            organizerId: e.organizerId ? { ...e.organizerId, id: e.organizerId._id?.toString() || e.organizerId.toString() } : null,
            college: e.collegeId,
            collegeId: e.collegeId ? { ...e.collegeId, id: e.collegeId._id?.toString() || e.collegeId.toString() } : null,
            _count: { registrations: regCountMap.get(e._id.toString()) || 0 },
        }));
        res.json(mapped);
    } catch (err) {
        next(err);
    }
};

export const adminDeleteEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        await Event.findByIdAndUpdate(req.params.id, { isActive: false });
        res.json({ message: 'Event removed by admin' });
    } catch (err) {
        next(err);
    }
};

export const adminListUsers = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const users = await User.find()
            .select('-password -refreshToken')
            .sort({ createdAt: -1 })
            .populate('collegeId')
            .lean() as any[];
        const mapped = users.map(u => ({
            ...u,
            id: u._id.toString(),
            college: u.collegeId,
        }));
        res.json(mapped);
    } catch (err) {
        next(err);
    }
};
