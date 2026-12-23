
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

export const connectDatabase = async (): Promise<void> => {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from environment variables.");
  }

  try {
    await mongoose.connect(MONGODB_URI);

    console.log("=====================================");
    console.log("FIXMATE DATABASE CONNECTED");
    console.log(`Database: ${mongoose.connection.name}`);
    console.log("=====================================");
  } catch (error) {
    console.error("FIXMATE DATABASE CONNECTION FAILED:", error);
    throw error;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.disconnect();
  console.log("FIXMATE DATABASE DISCONNECTED");
};
