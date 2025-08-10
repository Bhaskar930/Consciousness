import express from "express";
import dotenv from "dotenv";
import { initPinecone } from './config/pinecone.js';
import connectDB from "./config/db.js";
import router from "./routes/userRoute.js";
import cors from 'cors';
import contentRouter from "./routes/contentRoutes.js";
import shareRouter from "./routes/shareRoutes.js";
import { shareBrain } from "./controller/shareController.js";
import { UserMiddleware } from "./middleware/authMiddleware.js";
import searchRouter from "./routes/searchRoutes.js";
dotenv.config();
const app = express();
const allowedOrigins = [
    "https://consciousapp.vercel.app",
    ,
    "http://localhost:5173"
];
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        }
        else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));
app.use(express.json());
console.log("from index");
app.use("/api", router);
app.use("/api/content", contentRouter);
app.use("/api/share", shareRouter);
app.use("/api/search", searchRouter);
app.listen(3000, async () => {
    await initPinecone();
    await connectDB();
    console.log("App is listening at port 3000");
});
//# sourceMappingURL=index.js.map