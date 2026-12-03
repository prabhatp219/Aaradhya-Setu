require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { connectDB, getDBState } = require('./config/db');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

function isOriginAllowed(origin) {
  if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes('*')) {
    return true;
  }
  const normalized = origin.replace(/\/+$/, '');
  return allowedOrigins.some((pattern) => {
    if (pattern === normalized) return true;
    if (pattern.includes('*')) {
      const escaped = pattern
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\\\*/g, '.*');
      return new RegExp(`^${escaped}$`).test(normalized);
    }
    return false;
  });
}

app.use(
  cors({
    origin(origin, callback) {
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  const db = getDBState();
  res.json({
    success: true,
    service: 'Aaradhya Setu Puja Booking API',
    database: db,
    timestamp: new Date().toISOString(),
  });
});

// Ensure MongoDB Atlas is connected before handling booking queries
app.use('/api/bookings', (req, res, next) => {
  const db = getDBState();
  if (!db.connected) {
    return res.status(503).json({
      success: false,
      message:
        db.error ||
        'MongoDB Atlas is not connected. Add MONGO_URI in backend/.env and restart.',
    });
  }
  next();
});

app.use('/api/bookings', bookingRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

app.use((err, req, res, next) => {
  console.error('[API Error]', err);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`[Server] Aaradhya Setu API listening on http://localhost:${PORT}`);
  });
}

startServer();
