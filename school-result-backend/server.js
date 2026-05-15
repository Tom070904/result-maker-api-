const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Load environment variables FIRST
dotenv.config();

const app = express();

// ====================== MIDDLEWARE ======================
app.use(helmet());                    // Security headers
app.use(cors());                      // Allow frontend later
app.use(express.json());              // Parse JSON
app.use(express.urlencoded({ extended: true })); // For form data
app.use(morgan('dev'));               // Request logging

// ====================== BASIC HEALTH ROUTE ======================
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '✅ School Result Backend is LIVE!',
    version: '1.0',
    note: 'Welcome to the School Result Management System API. Please refer to the documentation for available endpoints.'
  });
});

// ====================== ROUTES ======================
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/classes', require('./routes/class.routes'));
app.use('/api/students', require('./routes/student.routes'));
app.use('/api/subjects', require('./routes/subject.routes'));
app.use('/api/results', require('./routes/result.routes'));
app.use('/api/reports', require('./routes/report.routes'));
app.use('/api/bulk', require('./routes/bulk.routes'));
// ====================== DATABASE CONNECTION ======================
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

// Error handling middleware
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

// ====================== START SERVER ======================
const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📍 Environment: ${process.env.NODE_ENV}`);
  });
};

startServer();

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received: shutting down gracefully');
  process.exit(0);
});