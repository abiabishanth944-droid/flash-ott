const mongoose = require('mongoose');
const User = require('./models/User');

async function deleteUser() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/flashott');
        const res = await User.deleteOne({ email: 'jsjebin6@gmail.com' });
        console.log('Delete result:', res);
    } catch (e) {
        console.error(e);
    } finally {
        await mongoose.disconnect();
    }
}

deleteUser();
