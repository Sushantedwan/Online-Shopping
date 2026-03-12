import mongoose from 'mongoose';

/**
 * Connect to MongoDB using Mongoose
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/online-shopping';
  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    console.error('Make sure MongoDB is running and MONGODB_URI in .env is correct.');
    process.exit(1);
  }
};

export default connectDB;
