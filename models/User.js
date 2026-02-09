const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    subscriptionStatus: {
        type: String,
        enum: ['none', 'pending', 'active'],
        default: 'none'
    },
    subscriptionPlan: {
        type: String, // 'bronze', 'silver', 'gold'
        default: null
    },
    transactionId: {
        type: String,
        default: null
    },
    isAdmin: {
        type: Boolean,
        default: false
    },
    isBlocked: {
        type: Boolean,
        default: false
    }
});

module.exports = mongoose.model('User', userSchema);
