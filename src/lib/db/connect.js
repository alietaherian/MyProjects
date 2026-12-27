const mongoose = require("mongoose");

const connectToDB = async () => {
  try {
    if (mongoose.connections[0].readyState) {
      return true;
    }
    await mongoose.connect(process.env.MONGO_URL, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    console.log("Connected To DB Successfully ^^");
  } catch (err) {
    console.log("DB Connection has error ->", err);
  }
};

export default connectToDB;
