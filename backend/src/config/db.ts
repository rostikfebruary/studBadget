import mongoose from 'mongoose';

export async function connectDb(): Promise<void> {
    const uri = process.env.MONGO_URI ?? 'mongodb://localhost:27018/studbudget';
    await mongoose.connect(uri);
    console.log('MongoDB підключено');
}