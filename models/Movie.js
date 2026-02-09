const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    posterUrl: {
        type: String,
        required: true
    },
    videoUrl: {
        type: String,
        required: true // Can be a local path or external URL
    },
    isPremium: {
        type: Boolean,
        default: false
    },
    category: {
        type: String, // 'movie', 'tv-show', 'trending', etc.
        default: 'movie'
    },
    views: {
        type: Number,
        default: 0
    },
    cast: {
        type: String, // Comma separated names or just a string
        default: ''
    }
});

module.exports = mongoose.model('Movie', movieSchema);
