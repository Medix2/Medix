const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Mongo_URL = process.env.dB_URL;

const connectDb = async () => {
  try {
    // Enhanced connection options for performance (Mongoose 8.x compatible)
    const options = {
      // Connection pool settings for better performance
      maxPoolSize: 50,        // Maximum number of connections in the pool
      minPoolSize: 5,         // Minimum number of connections in the pool
      
      // Connection timeout settings
      serverSelectionTimeoutMS: 10000,  // Time to try selecting a server
      socketTimeoutMS: 45000,            // Close sockets after 45 seconds of inactivity
      connectTimeoutMS: 10000,           // Give up initial connection after 10 seconds
      
      // Performance optimizations
      maxIdleTimeMS: 30000,              // Close connections after 30 seconds of inactivity
      
      // Connection retry settings
      retryWrites: true,
      
      // Read preferences for better performance
      readPreference: 'primary'
    };

    console.log('🔌 Connecting to MongoDB with optimized settings...');
    const connection = await mongoose.connect(Mongo_URL, options);
    
    // Event listeners for connection monitoring
    mongoose.connection.on('connected', () => {
      console.log('✅ Successfully Connected to MongoDB');
      console.log(`📊 Database: ${mongoose.connection.name}`);
      console.log(`🏢 Host: ${mongoose.connection.host}:${mongoose.connection.port}`);
    });

    mongoose.connection.on('error', (error) => {
      console.error('❌ MongoDB connection error:', error);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected');
    });

    // Graceful shutdown handling
    process.on('SIGINT', async () => {
      try {
        await mongoose.connection.close();
        console.log('🔌 MongoDB connection closed through app termination');
        process.exit(0);
      } catch (error) {
        console.error('Error during MongoDB shutdown:', error);
        process.exit(1);
      }
    });

    // Monitor connection pool (simplified for compatibility)
    setInterval(() => {
      const state = mongoose.connection.readyState;
      const states = {
        0: 'disconnected',
        1: 'connected', 
        2: 'connecting',
        3: 'disconnecting'
      };
      
      if (process.env.NODE_ENV === 'development') {
        console.log(`📊 MongoDB Status: ${states[state]}`);
      }
    }, 60000); // Log every minute in development

    return connection;
  } catch (error) {
    console.error("❌ Failed to Connect with MongoDB:", error);
    console.error("🔧 Connection troubleshooting:");
    console.error("1. Check if MongoDB is running");
    console.error("2. Verify connection string in .env file");
    console.error("3. Check network connectivity");
    console.error("4. Ensure database user has proper permissions");
    
    // Exit process if database connection fails
    process.exit(1);
  }
};

module.exports = connectDb;