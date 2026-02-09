const mongoose = require('mongoose');
const Movie = require('./models/Movie');

async function checkMovies() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/flashott');
        console.log('Connected to MongoDB');
        
        const movies = await Movie.find({}, 'title videoUrl posterUrl');
        console.log('--- Movie Records ---');
        movies.forEach(m => {
            console.log(`Title: ${m.title}`);
            console.log(`Video URL: ${m.videoUrl}`);
            console.log(`Poster URL: ${m.posterUrl}`);
            console.log('---------------------');
        });
        
        mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err);
    }
}

checkMovies();
