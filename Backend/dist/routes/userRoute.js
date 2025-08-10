import express from "express";
import { SignIn, SignUp } from "../controller/userController.js";
const router = express.Router();
console.log("from routes");
router.post("/signup", SignUp);
router.post("/signin", SignIn);
export default router;
//# sourceMappingURL=userRoute.js.map