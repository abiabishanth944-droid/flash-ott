const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect('mongodb://127.0.0.1:27017/flashott')
    .then(async () => {
        console.log('Connected to MongoDB');

        const testEmail = 'testuser_' + Date.now() + '@example.com';
        console.log('Attempting to register:', testEmail);

        try {
            const newUser = new User({
                name: 'Test Manual User',
                email: testEmail,
                password: 'password123',
                isAdmin: false
            });

            await newUser.save();
            console.log('SUCCESS: User created successfully!');
            console.log(newUser);
        } catch (err) {
            console.error('ERROR creating user:', err);
        } finally {
            mongoose.connection.close();
        }
    })
    .catch(err => {
        console.error('Connection Error:', err);
    });
