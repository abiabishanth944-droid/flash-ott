const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const User = require('./models/User');
const Movie = require('./models/Movie');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json()); // Built-in body parser
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // Serve uploaded files

// Video logs
app.use('/videos', express.static(path.join(__dirname, 'videos')));

app.use(express.static(__dirname)); // Serve frontend files

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/flashott';
mongoose.connect(MONGO_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// Multer Storage for File Uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

// Admin Credentials (Hardcoded check)
const ADMIN_EMAIL = 'abiabishanth944@gmail.com';
const ADMIN_PASS = 'abiabishanth944@';

// AUTH ROUTES

// Update Profile
app.put('/api/users/:id', async (req, res) => {
    const { name } = req.body;
    try {
        const user = await User.findByIdAndUpdate(req.params.id, { name }, { new: true });
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'Profile updated', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// Register
app.post('/register', async (req, res) => {
    console.log('--- Register Request Received ---');
    console.log('Body:', req.body);

    let { name, email, password } = req.body;

    // Normalize inputs
    if (name) name = name.trim();
    if (email) email = email.trim().toLowerCase();
    if (password) password = password.trim();

    if (!name || !email || !password) {
        console.log('Missing fields:', { name: !!name, email: !!email, password: !!password });
        return res.status(400).json({ message: 'Missing name, email, or password' });
    }

    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            console.log('User already exists:', email);
            return res.status(400).json({ message: 'User already exists' });
        }

        // Check if this is the super admin
        let isAdmin = false;
        if (email === ADMIN_EMAIL && password === ADMIN_PASS) {
            isAdmin = true;
        }

        const newUser = new User({ name, email, password, isAdmin });
        await newUser.save();
        console.log('User registered successfully:', email);
        res.status(201).json({ message: 'User created successfully', user: newUser });
    } catch (error) {
        console.error('Register Error Stack:', error);
        res.status(500).json({ message: 'Server error: ' + error.message, error: error.toString() });
    }
});

// Login
app.post('/login', async (req, res) => {
    let { email, password } = req.body;

    // Normalize inputs
    if (email) email = email.trim().toLowerCase();
    if (password) password = password.trim();

    if (!email || !password) {
        return res.status(400).json({ message: 'Please provide both email and password' });
    }

    try {
        console.log(`Login attempt for: ${email}`); // Debug log

        // Check DB Connection
        if (mongoose.connection.readyState !== 1) {
            console.error('Database not connected');
            return res.status(503).json({ message: 'Database refused connection. Is MongoDB running?' });
        }

        // Special Admin Check: If credentials match hardcoded Admin, ensure they exist and are Admin
        const HARDCODED_ADMIN_EMAIL = ADMIN_EMAIL.toLowerCase();

        if (email === HARDCODED_ADMIN_EMAIL && password === ADMIN_PASS) {
            console.log('Admin credentials matched. Upserting admin user...');

            // Upsert Admin User: Search by email. If found, update update fields. If not found, insert with setDefaultsOnInsert.
            const adminUser = await User.findOneAndUpdate(
                { email: HARDCODED_ADMIN_EMAIL }, // Filter
                {
                    $set: {
                        name: 'Admin',
                        password: ADMIN_PASS,
                        isAdmin: true,
                        subscriptionStatus: 'active'
                    }
                }, // Update
                { new: true, upsert: true, setDefaultsOnInsert: true } // Options
            );

            console.log('Admin user ready:', adminUser.email);

            return res.json({
                message: 'Login successful',
                user: {
                    id: adminUser._id,
                    name: adminUser.name,
                    email: adminUser.email,
                    isAdmin: adminUser.isAdmin,
                    subscriptionStatus: adminUser.subscriptionStatus,
                    subscriptionPlan: adminUser.subscriptionPlan
                }
            });
        }

        // Normal User Login
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'User not found' });

        // Block check
        if (user.isBlocked) {
            return res.status(403).json({ message: 'Your account has been blocked by the admin.' });
        }

        if (user.password !== password) return res.status(400).json({ message: 'Invalid credentials' });

        // Return user info including admin status and subscription
        res.json({
            message: 'Login successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                subscriptionStatus: user.subscriptionStatus,
                subscriptionPlan: user.subscriptionPlan
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// SUBSCRIPTION ROUTES

// Submit Payment
app.post('/api/payment/submit', async (req, res) => {
    const { userId, plan, transactionId } = req.body;
    try {
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.subscriptionPlan = plan;
        user.subscriptionStatus = 'active'; // Auto-approve
        user.transactionId = transactionId;
        await user.save();

        res.json({ message: 'Payment submitted for approval' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// ADMIN ROUTES

// Get All Users
app.get('/api/admin/users', async (req, res) => {
    try {
        const users = await User.find({ isAdmin: false }, '-password'); // Exclude password and Admin users
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// Approve Subscription
app.post('/api/admin/approve-subscription', async (req, res) => {
    const { userId } = req.body;
    try {
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.subscriptionStatus = 'active';
        await user.save();
        res.json({ message: 'User subscription approved' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// Grant Free Subscription (Admin Gift)
app.post('/api/admin/grant-subscription', async (req, res) => {
    const { userId } = req.body;
    try {
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.subscriptionStatus = 'active';
        user.subscriptionPlan = 'gold'; // Grant Gold by default
        user.transactionId = 'ADMIN-GIFT-' + Date.now();
        await user.save();
        res.json({ message: 'Free subscription granted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// Toggle Block User
app.post('/api/admin/toggle-block', async (req, res) => {
    const { userId, isBlocked } = req.body;
    try {
        const user = await User.findByIdAndUpdate(userId, { isBlocked }, { new: true });
        res.json({ message: 'User block status updated', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// CONTENT ROUTES

// Add Movie (with file upload)
app.post('/api/movies', upload.fields([{ name: 'poster' }, { name: 'video' }]), async (req, res) => {
    // Note: In a real app, 'video' might be too large for simple multer/disk storage without streaming or external storage.
    // For this demo, we assume relatively small files or we just store the path if provided as string.

    // However, the user might want to provide Links OR Uploads. 
    // Let's support both. If file is uploaded, use that path. If text is sent, use that.

    const { title, description, isPremium, category } = req.body;
    let posterUrl = req.body.posterUrl;
    let videoUrl = req.body.videoUrl;

    if (req.files['poster']) {
        posterUrl = 'uploads/' + req.files['poster'][0].filename;
    }
    if (req.files['video']) {
        videoUrl = 'uploads/' + req.files['video'][0].filename;
    }

    try {
        const newMovie = new Movie({
            title,
            description,
            posterUrl,
            videoUrl,
            isPremium: isPremium === 'true', // Convert string to boolean
            category
        });
        await newMovie.save();
        res.status(201).json({ message: 'Movie added successfully', movie: newMovie });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// Increment Movie Views
app.post('/api/movies/:id/view', async (req, res) => {
    try {
        const movie = await Movie.findByIdAndUpdate(
            req.params.id,
            { $inc: { views: 1 } },
            { new: true }
        );
        if (!movie) return res.status(404).json({ message: 'Movie not found' });
        res.json({ message: 'View counted', views: movie.views });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// Get Movies
app.get('/api/movies', async (req, res) => {
    try {
        const movies = await Movie.find();
        res.json(movies);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// Delete Movie
app.delete('/api/movies/:id', async (req, res) => {
    try {
        const movie = await Movie.findByIdAndDelete(req.params.id);
        if (!movie) return res.status(404).json({ message: 'Movie not found' });
        res.json({ message: 'Movie deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// Download Route (Forces Content-Disposition: attachment)
app.get('/api/download', (req, res) => {
    const file = req.query.file;
    if (!file) {
        return res.status(400).send('File parameter is missing');
    }

    // Standardize slashes
    const normalizedFile = file.replace(/\\/g, '/');

    // We expect input like "videos/leo.mp4" or "uploads/..."
    const filePath = path.join(__dirname, normalizedFile);

    res.download(filePath, (err) => {
        if (err) {
            console.error('Download error for file:', filePath, err);
            if (!res.headersSent) {
                res.status(404).send('File not found or access denied');
            }
        }
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
