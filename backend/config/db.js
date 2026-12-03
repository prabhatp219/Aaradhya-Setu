const mongoose = require('mongoose');

let dbState = {
  connected: false,
  mode: 'disconnected', // 'mongodb-atlas' | 'mongodb' | 'disconnected'
  uriLabel: 'Not configured',
  error: '',
};

/**
 * Connects to the live MongoDB Atlas (or configured MongoDB) database via MONGO_URI.
 */
async function connectDB() {
  const configuredUri = (process.env.MONGO_URI || '').trim();

  if (!configuredUri) {
    dbState = {
      connected: false,
      mode: 'disconnected',
      uriLabel: 'MONGO_URI missing in backend/.env',
      error:
        'MONGO_URI is not set. Add your MongoDB Atlas connection string in backend/.env.',
    };
    console.warn(`[DB] ${dbState.error}`);
    return dbState;
  }

  try {
    await mongoose.connect(configuredUri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });

    const isAtlas = configuredUri.startsWith('mongodb+srv://');
    dbState = {
      connected: true,
      mode: isAtlas ? 'mongodb-atlas' : 'mongodb',
      uriLabel: isAtlas ? 'MongoDB Atlas (Live)' : 'MongoDB (Configured URI)',
      error: '',
    };
    console.log(`[DB] Connected to ${dbState.uriLabel}`);
    return dbState;
  } catch (err) {
    dbState = {
      connected: false,
      mode: 'disconnected',
      uriLabel: 'Connection Failed',
      error: err.message,
    };
    console.error(`[DB] MongoDB connection error: ${err.message}`);
    return dbState;
  }
}

function getDBState() {
  return {
    ...dbState,
    readyState: mongoose.connection.readyState,
  };
}

module.exports = {
  connectDB,
  getDBState,
};
