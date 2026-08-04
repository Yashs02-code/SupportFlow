import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/supportflow';
  const dbName = process.env.MONGODB_DB || 'supportflow';
  try {
    // Provide dbName explicitly so Mongoose writes to the expected database
    await mongoose.connect(uri, {
      dbName,
      // other options can be added here if needed
    });
    console.log('Connected to MongoDB:', `${uri} (db=${dbName})`);
  } catch (err) {
    console.error('MongoDB connection error:', err);
    throw err;
  }
}
