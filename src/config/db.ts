import mongoose from "mongoose";

export const connectDB = async () => {
  const MONGO_URI = process.env.MONGO_URI;

  try {
    if (MONGO_URI) {
      await mongoose.connect(MONGO_URI);
      console.log("Database connection successful");
    } else {
      console.error("CRITICAL ERROR : MONGO_URI missing in Env File");
      process.exit(1);
    }
  } catch (err) {
    console.log(`Database connection unsuccessful : ${err}`);
    process.exit(1);
  }
};
