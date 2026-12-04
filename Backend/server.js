
const express = require('express');
const app = express();

const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const cors = require('cors');

require('dotenv').config();

// Database connection
const connectDB = require('./config/db');

// Error middleware
const errorHandler = require('./middleware/errorMiddleware');

// AI routes
const aiRoutes = require('./routes/aiRoutes');

// MongoDB connection
connectDB()
    .then(() => {
        console.log("Database connected successfully");
    })
    .catch((err) => {
        console.error("Database connection error:", err);
    });

// CORS configuration
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://localhost:5174'
    ],
    credentials: true,
    methods: [
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'OPTIONS'
    ],
    allowedHeaders: [
        'Content-Type',
        'Authorization'
    ]
}));

// Security middleware
app.use(helmet());

// Cookie parser
app.use(cookieParser());

// JSON body parser
app.use(express.json());

// Authentication routes
app.use('/auth', require('./routes/authRoutes'));

// Task routes
app.use('/tasks', require('./routes/taskRoutes'));

// Upload routes
app.use('/api', require('./routes/uploadRoutes'));

// AI routes
app.use('/ai', aiRoutes);

// Test API route
app.get('/api', (req, res) => {
    console.log(res.getHeaders());
    res.send("Get API working");
});

// Global error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
