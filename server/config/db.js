import mongoose from 'mongoose';
import { autoSeed } from './autoSeed.js';

let mongoServer;

const connectDB = async () => {
  let uri = process.env.MONGODB_URI;
  let usingMemoryDB = false;

  try {
    // Determine if we should attempt to run local/in-memory fallback
    if (!uri || uri.includes('localhost') || uri.includes('127.0.0.1')) {
      try {
        if (uri) {
          // Attempt to connect to local DB with short timeout
          await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
          console.log('MongoDB Connected to local database');
          await autoSeed();
          return;
        }
      } catch (err) {
        console.log('Local MongoDB not running. Initializing in-memory MongoDB fallback...');
      }

      // If local connection failed or no URI specified, spin up in-memory DB
      try {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        mongoServer = await MongoMemoryServer.create();
        uri = mongoServer.getUri();
        process.env.MONGODB_URI = uri; // Set in env for seeding or reference
        usingMemoryDB = true;
      } catch (memError) {
        console.error('Failed to start mongodb-memory-server:', memError.message);
        throw new Error('No database connection available and in-memory server failed to start.');
      }
    }

    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log(`MongoDB Connected: ${conn.connection.host} ${usingMemoryDB ? '(In-Memory Database)' : ''}`);
    
    // Auto seed database if it's empty
    await autoSeed();
  } catch (error) {
    console.warn(`[DB Warning] Failed to connect to database: ${error.message}`);
    
    if (!usingMemoryDB) {
      console.log('Falling back to in-memory MongoDB database...');
      try {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        mongoServer = await MongoMemoryServer.create();
        const fallbackUri = mongoServer.getUri();
        process.env.MONGODB_URI = fallbackUri;
        
        const conn = await mongoose.connect(fallbackUri);
        console.log(`MongoDB Connected: ${conn.connection.host} (In-Memory Database Fallback)`);
        await autoSeed();
      } catch (fallbackError) {
        console.error('Fatal Database Connection Error (including in-memory fallback):', fallbackError.message);
        process.exit(1);
      }
    } else {
      process.exit(1);
    }
  }
};

export const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    if (mongoServer) {
      await mongoServer.stop();
    }
  } catch (error) {
    console.error(`Error disconnecting database: ${error.message}`);
  }
};

export default connectDB;
