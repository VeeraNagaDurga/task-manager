const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const { errorHandler } = require('./middleware/errorHandler');
const devMockRoutes = require('./routes/devMock');

const app = express();

const rawOrigins = process.env.CORS_ORIGINS || '';
const allowedOrigins = rawOrigins
  ? rawOrigins.split(',').map((origin) => origin.trim()).filter(Boolean)
  : ['http://localhost:3000', 'http://localhost:5000'];


let corsOptions;
// If a wildcard origin is explicitly provided, allow any origin (no credentials)
if (allowedOrigins.length === 1 && allowedOrigins[0] === '*') {
  corsOptions = {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
  };
} else {
  corsOptions = {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // allow server-to-server or same-origin requests
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true
  };
}
 

// Middlewares
app.use(express.json());
app.use(morgan('dev'));
// Enable CORS using the configured options
app.use(cors(corsOptions));
// Handle preflight requests for all routes
app.options('*', cors(corsOptions));

// API routes will be mounted after DB connection (real or mock)

// Note: static file serving and error handler are mounted after routes are registered

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || '';

function startServer() {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

async function connectAndStart() {
  try {
    const env = process.env.NODE_ENV || 'development';
    if (MONGODB_URI) {
      // Connect to real MongoDB
      await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
      console.log('Connected to MongoDB');
      // Mount real DB-backed routes
      app.use('/api/auth', authRoutes);
      app.use('/api/tasks', taskRoutes);
    } else if (env === 'production') {
      console.error('MONGODB_URI is required in production. Set it in .env and restart.');
      process.exit(1);
    } else {
      // Development fallback: use in-memory mock routes for convenience
      console.log('No MONGODB_URI provided — using in-memory mock backend (development only)');
      app.use('/api', devMockRoutes);
    }

    // Serve frontend static files AFTER API routes so APIs are not intercepted
    app.use(express.static(path.join(__dirname, 'public')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'public', 'index.html'));
    });

    // Error handler
    app.use(errorHandler);

    startServer();
  } catch (err) {
    console.error('Startup error:', err && err.message ? err.message : err);
    process.exit(1);
  }
}

connectAndStart();
