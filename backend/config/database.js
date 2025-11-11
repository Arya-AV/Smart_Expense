const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // Connection event listeners
    mongoose.connection.on('connected', () => {
      console.log('🔗 Mongoose connected to MongoDB');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ Mongoose connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ Mongoose disconnected from MongoDB');
    });

  } catch (error) {
    console.error('❌ MongoDB Connection Failed:', error.message);
    
    // Log specific connection errors for debugging
    if (error.name === 'MongoServerSelectionError') {
      console.error('📡 Check your MongoDB Atlas connection string and network access');
    } else if (error.name === 'MongoParseError') {
      console.error('🔗 Invalid MongoDB connection string format');
    }
    
    process.exit(1);
  }
};

module.exports = { connectDB };
