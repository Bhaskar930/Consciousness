import mongoose from "mongoose";
const connectDB = async () => {
    await mongoose
        .connect(process.env.MONGO_URI)
        .then(() => {
        console.log("DB Connected successfully");
    })
        .catch((error) => {
        console.log("DataBase Connection Failed", error);
    });
};
export default connectDB;
//# sourceMappingURL=db.js.map