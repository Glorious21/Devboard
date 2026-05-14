// the brain of your authentication system
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcrypt';
import pool from './db.js';

export default function configurePassport(passport) {

    passport.use(new LocalStrategy(
        { usernameField: 'email' }, // use "email" instead of "username"
        async (email, password, done) => {
            try {       
                const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
                const user = result.rows[0];
                if (!user) { return done(null, false, { message: 'No account with that email exists.' });
            }
                const match = await bcrypt.compare(password, user.password);
                if (!match) {
                    return done(null, false, { message: 'Incorrect password.' });
                }
                return done(null, user);
            } catch (err) {
                return done(err);
            }       
        }
    ));

    // serialize user into the session : what to save in the session after login
    // here we save the user id in the session, you could save other info if needed
    passport.serializeUser((user, done) => {
        done(null, user.id);
    });
    // deserialize user from the session : how to get the user info back from the session
    passport.deserializeUser(async (id, done) => {
        try {
            const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
            const user = result.rows[0];
            done(null, user);
        } catch (err) {
            done(err);
        }
    });

}
