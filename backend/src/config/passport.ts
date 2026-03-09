import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/User';

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID || '',
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
            callbackURL: `${process.env.BACKEND_URL || 'http://localhost:4000'}/api/auth/google/callback`,
        },
        async (_accessToken, _refreshToken, profile, done) => {
            try {
                const email = profile.emails?.[0]?.value;
                if (!email) return done(new Error('No email from Google'), undefined);

                let user = await User.findOne({ email });
                if (user) {
                    if (!user.googleId) {
                        user = await User.findOneAndUpdate(
                            { email },
                            { googleId: profile.id, avatar: profile.photos?.[0]?.value },
                            { new: true }
                        );
                    }
                } else {
                    user = await User.create({
                        name: profile.displayName,
                        email,
                        googleId: profile.id,
                        avatar: profile.photos?.[0]?.value,
                        role: 'participant',
                    });
                }
                done(null, { userId: user!._id.toString(), role: user!.role, email: user!.email });
            } catch (err) {
                done(err as Error, undefined);
            }
        }
    )
);

export default passport;
