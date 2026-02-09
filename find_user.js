const mongoose = require('mongoose');
const User = require('./models/User');

async function findUser() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/flashott');
        const user = await User.findOne({ email: 'jsjebin6@gmail.com' });
        if (user) {
            console.log('User found:');
            console.log(JSON.stringify(user, null, 2));
            console.log('Password length:', user.password.length);
            console.log('Password characters:', user.password.split('').map(c => c.charCodeAt(0)));
        } else {
            console.log('User NOT found with exact email match.');
            // Fuzzy search
            const allUsers = await User.find({}, 'email');
            console.log('All emails in DB:', allUsers.map(u => u.email));
        }
    } catch (e) {
        console.error(e);
    } finally {
        await mongoose.disconnect();
    }
}

findUser();
