import mongoose from 'mongoose';
import 'dotenv/config';
import tls from 'tls';

// Force TLS 1.2 globally to avoid handshake bugs on Windows/OpenSSL 3 (Alert 80)
if (tls.DEFAULT_MAX_VERSION) {
  tls.DEFAULT_MAX_VERSION = 'TLSv1.2';
}

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      family: 4, // Critical for Windows OpenSSL 3 handshake issues
      serverSelectionTimeoutMS: 30000,
      tls: true,
      tlsAllowInvalidCertificates: true,
      tlsAllowInvalidHostnames: true,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.error('If this persists, check if your MongoDB Atlas IP whitelist is active.');
    process.exit(1);
  }
};

export default connectDB;
