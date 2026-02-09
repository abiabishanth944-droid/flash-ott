const mongoose = require('mongoose');
const User = require('./models/User');

async function listUsers() {
    await mongoose.connect('mongodb://127.0.0.1:27017/flashott');
    const users = await User.find({});
    console.log(JSON.stringify(users, null, 2));
    await mongoose.disconnect();
}

listUsers();
