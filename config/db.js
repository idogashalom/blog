import mongoose from 'mongoose';

async function connectDB() {
    if (!process.env.MONGODB_URI) {
        throw new Error('Set MONGODB_URI in .env');
    }

    await mongoose.connect(process.env.MONGODB_URI);
    
    console.log('MongoDB connected');
}

export default connectDB;
