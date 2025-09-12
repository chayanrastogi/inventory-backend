const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const path = require('path');

dotenv.config();
const app = express();

// Configure CORS to allow requests from your React Native app
app.use(cors({
  origin: ['http://localhost:8081', 'exp://192.168.1.100:8081'], // Add your Expo dev server URL
  credentials: true
}));

app.use(express.json());

// Connect DB
connectDB();

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/items', require('./routes/items')); // Make sure this points to items.js, not upload.js

const PORT = process.env.PORT || 5050;
const HOST = process.env.HOST || '0.0.0.0'; // Listen on all network interfaces

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
  console.log(`Local: http://localhost:${PORT}`);
});