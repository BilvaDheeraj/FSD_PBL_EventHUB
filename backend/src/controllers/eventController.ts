import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Event from '../models/Event';
import InvitedCollege from '../models/InvitedCollege';
import Registration from '../models/Registration';
import User from '../models/User';
import { AuthRequest } from '../middleware/authMiddleware';
import { createError } from '../middleware/errorHandler';
import { generateUniqueSlug, paginate } from '../utils/helpers';
import { Parser } from 'json2csv';

export const listEvents = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { page = 1, limit = 10, category, college, search } = req.query;
        const { take, skip } = paginate(Number(page), Number(limit));

        let userCollegeId: mongoose.Types.ObjectId | null = null;
        if (req.user?.userId) {
            const me = await User.findById(req.user.userId).select('collegeId');
            userCollegeId = me?.collegeId ? new mongoose.Types.ObjectId(me.collegeId.toString()) : null;
        }

        const where: any = { isActive: true };
        if (category) where.category = category;
        if (search) {
            where.$or = [
                { title: { $regex: search as string, $options: 'i' } },
                { description: { $regex: search as string, $options: 'i' } },
            ];
        }
        if (college) where.collegeId = new mongoose.Types.ObjectId(college as string);

        // Visibility filtering
        if (req.user?.role === 'admin') {
            // Admin sees all
        } else if (!req.user) {
            where.visibility = 'public';
        } else if (userCollegeId) {
            // Get eventIds where this college is invited
            const invitedEventDocs = await InvitedCollege.find({ collegeId: userCollegeId }).select('eventId');
            const invitedEventIds = invitedEventDocs.map(d => d.eventId);
            where.$or = [
                { visibility: 'public' },
                { visibility: 'college_only', collegeId: userCollegeId },
                { visibility: 'invited', _id: { $in: invitedEventIds } },
            ];
        } else {
            where.visibility = 'public';
        }

        const [events, total] = await Promise.all([
            Event.find(where)
                .sort({ date: 1 })
                .skip(skip)
                .limit(take)
                .populate('organizerId', 'id name avatar')
                .populate('collegeId', 'id name logoUrl')
                .lean(),
            Event.countDocuments(where),
        ]);

        // Add registration count to each event
        const eventIds = events.map((e: any) => e._id);
        const regCounts = await Registration.aggregate([
            { $match: { eventId: { $in: eventIds }, status: 'going' } },
            { $group: { _id: '$eventId', count: { $sum: 1 } } },
        ]);
        const regCountMap = new Map(regCounts.map((r: any) => [r._id.toString(), r.count]));

        const enriched = events.map((e: any) => ({
            ...e,
            id: e._id.toString(),
            organizerId: e.organizerId ? { ...e.organizerId, id: e.organizerId._id?.toString() || e.organizerId.toString() } : null,
            collegeId: e.collegeId ? { ...e.collegeId, id: e.collegeId._id?.toString() || e.collegeId.toString() } : null,
            _count: { registrations: regCountMap.get(e._id.toString()) || 0 },
        }));

        res.json({ events: enriched, total, page: Number(page), limit: take, totalPages: Math.ceil(total / take) });
    } catch (err) {
        next(err);
    }
};

export const getEvent = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const event = await Event.findOne({ slug: req.params.slug })
            .populate('organizerId', 'id name avatar email')
            .populate('collegeId', 'id name city')
            .lean() as any;
        if (!event) return next(createError(404, 'Event not found'));

        const invitedColleges = await InvitedCollege.find({ eventId: event._id })
            .populate('college')
            .lean();
        const regCount = await Registration.countDocuments({ eventId: event._id, status: 'going' });

        res.json({
            ...event,
            id: event._id.toString(),
            organizerId: event.organizerId ? { ...event.organizerId, id: event.organizerId._id?.toString() || event.organizerId.toString() } : null,
            collegeId: event.collegeId ? { ...event.collegeId, id: event.collegeId._id?.toString() || event.collegeId.toString() } : null,
            invitedColleges,
            _count: { registrations: regCount },
        });
    } catch (err) {
        next(err);
    }
};

export const createEvent = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const user = req.user!;
        const {
            title, description, bannerUrl, category, date, endDate,
            venue, onlineLink, maxParticipants, deadline, visibility,
            isPaid, ticketPrice, invitedCollegeIds,
        } = req.body;

        const slug = await generateUniqueSlug(title);
        const event = await Event.create({
            title, description, bannerUrl, category, slug,
            date: new Date(date),
            endDate: endDate ? new Date(endDate) : undefined,
            venue, onlineLink,
            maxParticipants: Number(maxParticipants),
            deadline: new Date(deadline),
            visibility: visibility || 'public',
            isPaid: !!isPaid,
            ticketPrice: isPaid ? Number(ticketPrice) : 0,
            organizerId: new mongoose.Types.ObjectId(user.userId),
            collegeId: req.body.collegeId ? new mongoose.Types.ObjectId(req.body.collegeId) : undefined,
        });

        // Create invited college records
        if (invitedCollegeIds?.length) {
            await InvitedCollege.insertMany(
                invitedCollegeIds.map((cId: string) => ({
                    eventId: event._id,
                    collegeId: new mongoose.Types.ObjectId(cId),
                }))
            );
        }

        const populated = await Event.findById(event._id)
            .populate('organizerId', 'id name')
            .lean() as any;

        const invitedColleges = await InvitedCollege.find({ eventId: event._id })
            .populate('college')
            .lean();

        res.status(201).json({
            ...populated,
            id: populated._id.toString(),
            organizerId: populated.organizerId ? { ...populated.organizerId, id: populated.organizerId._id?.toString() || populated.organizerId.toString() } : null,
            invitedColleges,
        });
    } catch (err) {
        next(err);
    }
};

export const updateEvent = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const event = await Event.findById(id);
        if (!event) return next(createError(404, 'Event not found'));
        if (event.organizerId.toString() !== req.user!.userId && req.user!.role !== 'admin') {
            return next(createError(403, 'Not authorized'));
        }
        const updated = await Event.findByIdAndUpdate(id, req.body, { new: true }).lean() as any;
        res.json({ ...updated, id: updated._id.toString() });
    } catch (err) {
        next(err);
    }
};

export const deleteEvent = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const event = await Event.findById(id);
        if (!event) return next(createError(404, 'Event not found'));
        if (event.organizerId.toString() !== req.user!.userId && req.user!.role !== 'admin') {
            return next(createError(403, 'Not authorized'));
        }
        await Event.findByIdAndUpdate(id, { isActive: false });
        res.json({ message: 'Event deleted' });
    } catch (err) {
        next(err);
    }
};

export const getAttendees = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const event = await Event.findById(id);
        if (!event) return next(createError(404, 'Event not found'));
        if (event.organizerId.toString() !== req.user!.userId && req.user!.role !== 'admin') {
            return next(createError(403, 'Not authorized'));
        }
        const regs = await Registration.find({ eventId: id })
            .populate({ path: 'user', select: 'id name email avatar', populate: { path: 'collegeId' } })
            .lean() as any[];

        const mappedRegs = regs.map(r => ({
            ...r,
            id: r._id.toString(),
            user: r.user ? {
                ...r.user,
                id: r.user._id?.toString() || r.user.toString(),
                collegeId: r.user.collegeId ? {
                    ...r.user.collegeId,
                    id: r.user.collegeId._id?.toString() || r.user.collegeId.toString()
                } : null
            } : null
        }));
        res.json(mappedRegs);
    } catch (err) {
        next(err);
    }
};

export const exportCSV = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const event = await Event.findById(id);
        if (!event) return next(createError(404, 'Event not found'));
        if (event.organizerId.toString() !== req.user!.userId && req.user!.role !== 'admin') {
            return next(createError(403, 'Not authorized'));
        }
        const regs = await Registration.find({ eventId: id })
            .populate('user', 'name email')
            .lean() as any[];

        const rows = regs.map(r => ({
            Name: r.user?.name,
            Email: r.user?.email,
            Status: r.status,
            RegisteredAt: r.createdAt?.toISOString(),
        }));
        const parser = new Parser({ fields: ['Name', 'Email', 'Status', 'RegisteredAt'] });
        const csv = parser.parse(rows);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${event.slug}-attendees.csv"`);
        res.send(csv);
    } catch (err) {
        next(err);
    }
};

export const generateAIDescription = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { title, category, venue } = req.body;

        if (process.env.OPENAI_API_KEY) {
            const OpenAI = (await import('openai')).default;
            const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
            const prompt = `Write a professional, engaging event description (3-4 sentences) for a college ${category} event titled "${title}" at "${venue}". Make it exciting and informative.`;
            const completion = await openai.chat.completions.create({
                model: 'gpt-3.5-turbo',
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 200,
            });
            return res.json({ description: completion.choices[0].message.content });
        }

        const templates: Record<string, string[]> = {
            hackathon: [
                `Get ready to innovate at **${title}**, an intensive hackathon at ${venue} where students come together to build cutting-edge solutions in record time. Form your team, choose a challenge, and spend hours coding, designing, and pitching your way to victory. Whether you're a seasoned developer or a first-time hacker, this is your chance to learn fast, network with peers, and win exciting prizes. Don't miss out — register now and bring your best ideas!`,
            ],
            workshop: [
                `Join us for **${title}**, a hands-on workshop at ${venue} designed to equip you with practical skills and industry insights. Led by experienced practitioners, this session blends theory with real-world application so you leave with actionable knowledge. Seats are limited — secure yours today!`,
            ],
            seminar: [
                `${title} is an enlightening seminar at ${venue} bringing together thought leaders, researchers, and students to explore the latest trends and breakthroughs in the field. Register now to reserve your spot!`,
            ],
            competition: [
                `Compete, conquer, and claim glory at **${title}** — the ultimate competition held at ${venue}. Test your skills against the brightest students, impress a panel of expert judges, and compete for exciting prizes. Register now!`,
            ],
            meetup: [
                `${title} is a casual yet inspiring meetup at ${venue} where students, enthusiasts, and professionals come together to connect, share ideas, and grow their networks. Join us!`,
            ],
        };

        const pool = templates[category] || templates['seminar'];
        const description = pool[Math.floor(Math.random() * pool.length)].replace(/\*\*/g, '');
        res.json({ description });
    } catch (err) {
        next(err);
    }
};
