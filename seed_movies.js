const mongoose = require('mongoose');
const Movie = require('./models/Movie');

const movies = [
    // --- VIJAY SPECIALS ---
    {
        title: "Leo",
        check: "leo1",
        description: "A mild-mannered café owner becomes a local hero.",
        posterUrl: "images/lleeoo.webp",
        videoUrl: "videos/leo1.mp4",
        category: "trending",
        isPremium: true,
        cast: "Vijay, Sanjay Dutt, Arjun, Trisha, Gautham Vasudev Menon"
    },
    {
        title: "Jana Nayagan",
        description: "A gripping political thriller.",
        posterUrl: "images/jn.jpg",
        videoUrl: "videos/jananayagan.mp4",
        category: "trending",
        isPremium: false
    },
    {
        title: "Theri",
        description: "A former police officer protects his daughter.",
        posterUrl: "images/theri.jpg",
        videoUrl: "videos/ther.mp4",
        category: "movie",
        isPremium: false
    },
    {
        title: "Bigil",
        description: "A former football player coaches a women's team.",
        posterUrl: "images/bigil.jpg",
        videoUrl: "videos/Bigil.mp4",
        category: "movie",
        isPremium: false
    },
    {
        title: "Kaththi",
        description: "A crook fights for farmers' rights.",
        posterUrl: "images/kaththi.jpg",
        videoUrl: "videos/Kaththi.mp4",
        category: "movie",
        isPremium: false
    },
    {
        title: "Master",
        description: "An alcoholic professor takes on a gangster.",
        posterUrl: "images/master.jpg",
        videoUrl: "videos/Master.mp4",
        category: "movie",
        isPremium: false
    },
    {
        title: "GOAT",
        description: "The Great of All Time action saga.",
        posterUrl: "images/goat.jpeg",
        videoUrl: "videos/Goat.mp4",
        category: "trending",
        isPremium: true
    },
    {
        title: "Pokkiri",
        description: "An undercover cop infiltrates a gang.",
        posterUrl: "images/pokiri.jpg",
        videoUrl: "videos/Pokkiri.mp4",
        category: "movie",
        isPremium: false
    },
    {
        title: "Sachein",
        description: "A college love story.",
        posterUrl: "images/sachein.jpg",
        videoUrl: "videos/sachin.mp4",
        category: "movie",
        isPremium: false
    },
    {
        title: "Vaseegara",
        description: "A romantic comedy entertainer.",
        posterUrl: "images/vasigara.jpg",
        videoUrl: "videos/Vaseegara.mp4",
        category: "movie",
        isPremium: false
    },

    // --- HOLLYWOOD ---
    {
        title: "Avengers: Endgame",
        description: "The Avengers assemble one last time.",
        posterUrl: "images/endgame.png",
        videoUrl: "videos/endgame.mp4",
        category: "movie",
        isPremium: true
    },
    {
        title: "Justice League",
        description: "DC heroes unite to save the world.",
        posterUrl: "images/jl.jpg",
        videoUrl: "videos/dc.mp4",
        category: "movie",
        isPremium: true
    },
    {
        title: "The Conjuring",
        description: "Paranormal investigators work a dark case.",
        posterUrl: "images/conjuring.jpg",
        videoUrl: "videos/Conjuring.webm",
        category: "movie",
        isPremium: false
    },
    {
        title: "Final Destination 6",
        description: "You cannot cheat death.",
        posterUrl: "images/fd6.jpg",
        videoUrl: "videos/The_Final_Destina6.mp4",
        category: "movie",
        isPremium: false
    },
    {
        title: "2012",
        description: "A global cataclysm endangers humanity.",
        posterUrl: "images/2012.jpg",
        videoUrl: "videos/2012.mp4",
        category: "movie",
        isPremium: true
    },
    {
        title: "Jurassic World",
        description: "Dinosaurs run wild in a new park.",
        posterUrl: "images/jsw.jpg",
        videoUrl: "videos/jurasic.mp4",
        category: "movie",
        isPremium: false
    },
    {
        title: "Avatar",
        description: "A marine on an alien moon.",
        posterUrl: "images/av.jpg",
        videoUrl: "videos/Av.mp4",
        category: "movie",
        isPremium: true
    },

    // --- TV SHOWS ---
    {
        title: "Stranger Things S3",
        description: "Summer in Hawkins brings new terrors.",
        posterUrl: "images/s3.jpg",
        videoUrl: "videos/st3.mp4",
        category: "tv-show",
        isPremium: false
    },
    {
        title: "Stranger Things S4",
        description: "A new threat emerges from the Upside Down.",
        posterUrl: "https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg",
        videoUrl: "videos/st4.mp4",
        category: "tv-show",
        isPremium: true
    },
    {
        title: "Love of Tangerines",
        description: "A tale of romance and drama.",
        posterUrl: "images/lf.jpg",
        videoUrl: "videos/lt.mp4",
        category: "tv-show",
        isPremium: false
    },

    // --- OTHERS ---
    {
        title: "Poovey Unakkaga",
        description: "A classic tale of unrequited love.",
        posterUrl: "images/povey.jpg",
        videoUrl: "videos/poveay.mp4",
        category: "movie",
        isPremium: false
    },
    {
        title: "Good Bad Ugly",
        description: "Action thriller.",
        posterUrl: "images/gbu.jpg",
        videoUrl: "videos/Gbu.mp4",
        category: "movie",
        isPremium: false
    }
];

mongoose.connect('mongodb://127.0.0.1:27017/flashott')
    .then(async () => {
        console.log('Connected to MongoDB');

        try {
            // Optional: Clear existing movies to avoid duplicates if run multiple times
            await Movie.deleteMany({});
            console.log('Cleared existing movies');

            await Movie.insertMany(movies);
            console.log('SUCCESS: Added ' + movies.length + ' movies to the database.');
        } catch (err) {
            console.error('ERROR seeding movies:', err);
        } finally {
            mongoose.connection.close();
        }
    })
    .catch(err => {
        console.error('Connection Error:', err);
    });
