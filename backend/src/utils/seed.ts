import 'dotenv/config';
import connectDB from '../config/db';
import College from '../models/College';
import User from '../models/User';
import Event from '../models/Event';
import bcrypt from 'bcryptjs';

async function seed() {
    await connectDB();
    console.log('🌱 Seeding database...');

    // Colleges
    const collegeData = [
        { name: 'MIT', domain: 'mit.edu', city: 'Cambridge' },
        { name: 'Stanford University', domain: 'stanford.edu', city: 'Stanford' },
        { name: 'IIT Bombay', domain: 'iit.ac.in', city: 'Mumbai' },
        { name: 'BITS Pilani', domain: 'bits.ac.in', city: 'Pilani' },
        { name: 'Woxsen University', domain: 'woxsen.edu.in', city: 'Hyderabad' },
        { name: 'VIT University', domain: 'vit.ac.in', city: 'Vellore' },
        { name: 'SRM Institute of Science and Technology', domain: 'srm.edu.in', city: 'Chennai' },
        { name: 'Manipal Institute of Technology', domain: 'manipal.edu', city: 'Manipal' },
    ];

    const colleges = await Promise.all(
        collegeData.map(data =>
            College.findOneAndUpdate({ domain: data.domain }, data, { upsert: true, new: true })
        )
    );
    console.log(`✅ Seeded ${colleges.length} colleges`);

    // Users
    const adminPassword = await bcrypt.hash('admin123', 12);
    const orgPassword = await bcrypt.hash('org123', 12);
    const userPassword = await bcrypt.hash('user123', 12);

    const admin = await User.findOneAndUpdate(
        { email: 'admin@eventhub.com' },
        { name: 'Admin User', email: 'admin@eventhub.com', password: adminPassword, role: 'admin' },
        { upsert: true, new: true }
    );

    const organizer = await User.findOneAndUpdate(
        { email: 'organizer@iit.ac.in' },
        { name: 'Tech Club IIT', email: 'organizer@iit.ac.in', password: orgPassword, role: 'organizer', collegeId: colleges[2]._id },
        { upsert: true, new: true }
    );

    const _participant = await User.findOneAndUpdate(
        { email: 'student@bits.ac.in' },
        { name: 'Alex Student', email: 'student@bits.ac.in', password: userPassword, role: 'participant', collegeId: colleges[3]._id },
        { upsert: true, new: true }
    );

    console.log('✅ Seeded 3 users (admin, organizer, participant)');

    // Events
    await Event.findOneAndUpdate(
        { slug: 'hackathon-2026' },
        {
            title: 'HackSphere 2026',
            slug: 'hackathon-2026',
            description: 'A 24-hour inter-college hackathon to build innovative solutions for real-world problems. Teams of up to 4 participants. Prizes worth ₹1,00,000!',
            category: 'hackathon',
            date: new Date('2026-04-15T09:00:00Z'),
            endDate: new Date('2026-04-16T09:00:00Z'),
            venue: 'IIT Bombay Main Auditorium, Mumbai',
            maxParticipants: 200,
            deadline: new Date('2026-04-10T23:59:59Z'),
            visibility: 'public',
            isPaid: false,
            organizerId: organizer._id,
            collegeId: colleges[2]._id,
        },
        { upsert: true, new: true }
    );

    await Event.findOneAndUpdate(
        { slug: 'ai-workshop-2026' },
        {
            title: 'Intro to AI/ML Workshop',
            slug: 'ai-workshop-2026',
            description: 'Hands-on workshop covering machine learning fundamentals, neural networks, and practical Python projects with scikit-learn and TensorFlow.',
            category: 'workshop',
            date: new Date('2026-03-20T10:00:00Z'),
            venue: 'CS Lab 3, IIT Bombay',
            maxParticipants: 50,
            deadline: new Date('2026-03-18T23:59:59Z'),
            visibility: 'college_only',
            isPaid: true,
            ticketPrice: 299,
            organizerId: organizer._id,
            collegeId: colleges[2]._id,
        },
        { upsert: true, new: true }
    );

    console.log('✅ Seeded 2 events');
    console.log('\n🎉 Seeding complete!');
    console.log('\n📌 Credentials:');
    console.log('  Admin:     admin@eventhub.com / admin123');
    console.log('  Organizer: organizer@iit.ac.in / org123');
    console.log('  Student:   student@bits.ac.in  / user123');
    process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
