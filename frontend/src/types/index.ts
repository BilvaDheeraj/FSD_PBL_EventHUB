// Central TypeScript types for the EventHub application
export type UserRole = 'admin' | 'organizer' | 'participant';
export type EventCategory = 'workshop' | 'hackathon' | 'seminar' | 'competition' | 'meetup';
export type EventVisibility = 'public' | 'college_only' | 'invited';
export type RegistrationStatus = 'going' | 'waitlist' | 'cancelled';
export type PaymentStatus = 'pending' | 'completed' | 'refunded' | 'failed';

export interface College {
    id: number;
    name: string;
    domain?: string;
    logoUrl?: string;
    city?: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    avatar?: string;
    collegeId?: number;
    college?: College;
    createdAt: string;
}

export interface Event {
    id: number;
    slug: string;
    title: string;
    description: string;
    bannerUrl?: string;
    category: EventCategory;
    date: string;
    endDate?: string;
    venue: string;
    onlineLink?: string;
    maxParticipants: number;
    deadline: string;
    visibility: EventVisibility;
    isPaid: boolean;
    ticketPrice: number;
    isActive: boolean;
    organizerId: string | Pick<User, 'id' | 'name' | 'avatar' | 'email'>;
    organizer?: Pick<User, 'id' | 'name' | 'avatar' | 'email'>;
    collegeId?: number;
    college?: College;
    invitedColleges?: { collegeId: number; college: College }[];
    _count?: { registrations: number };
    createdAt: string;
}

export interface Registration {
    id: number;
    userId: string;
    eventId: number;
    status: RegistrationStatus;
    qrCode?: string;
    ticket?: Ticket;
    payment?: Payment;
    event: Event;
    user?: User;
    createdAt: string;
}

export interface Ticket {
    id: number;
    registrationId: number;
    eventId: number;
    userId: string;
    qrData: string;
    isUsed: boolean;
    usedAt?: string;
}

export interface Payment {
    id: number;
    registrationId: number;
    userId: string;
    eventId: number;
    amount: number;
    currency: string;
    status: PaymentStatus;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    createdAt: string;
}

export interface PaginatedResponse<T> {
    events?: T[];
    users?: T[];
    data?: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface AdminAnalytics {
    totalUsers: number;
    totalEvents: number;
    totalRegistrations: number;
    totalColleges: number;
    recentEvents: Array<Event & { _count: { registrations: number } }>;
}
