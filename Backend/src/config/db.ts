import mongoose from "mongoose";

const connectDB = async () => {
    
  await mongoose
    .connect(process.env.MONGO_URI as string)
    .then(() => {
      console.log("DB Connected successfully");
    })
    .catch((error) => {
      console.log("DataBase Connection Failed", error);
    });
};

export default connectDB;
