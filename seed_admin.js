const mongoose = require('mongoose');
const User = require('./models/User');

const ADMIN_EMAIL = 'abiabishanth944@gmail.com';
const ADMIN_PASS = 'abiabishanth944@';

mongoose.connect('mongodb://127.0.0.1:27017/flashott')
    .then(async () => {
        console.log('Connected to MongoDB');

        try {
            await User.deleteMany({ email: ADMIN_EMAIL });
            console.log('Cleared existing admin user');

            const admin = new User({
                name: 'Admin',
                email: ADMIN_EMAIL,
                password: ADMIN_PASS,
                isAdmin: true,
                subscriptionStatus: 'active',
                subscriptionPlan: 'gold'
            });

            await admin.save();
            console.log('SUCCESS: Admin user created successfully in DB!');
            console.log(admin);
        } catch (err) {
            console.error('ERROR creating admin:', err);
        } finally {
            mongoose.connection.close();
        }
    })
    .catch(err => {
        console.error('Connection Error:', err);
    });
