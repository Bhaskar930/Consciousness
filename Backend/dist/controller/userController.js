import z from "zod";
import bcrypt from "bcrypt";
import User from "../models/userModel.js";
import jwt from "jsonwebtoken";
export const SignUp = async (req, res) => {
    console.log("from controller");
    const createUserSchema = z.object({
        username: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(6),
    });
    const result = createUserSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({
            error: "Enter valid data",
        });
    }
    console.log(result);
    const { username, email, password } = result.data;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            username,
            email,
            password: hashedPassword,
        });
        return res.status(200).json({
            msg: "SignUp successfully",
            user: user,
        });
    }
    catch (error) {
        console.log(error);
    }
};
export const SignIn = async (req, res) => {
    const createUserSchema = z.object({
        email: z.string().email(),
        password: z.string().min(6),
    });
    const result = createUserSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({
            msg: "Fill all Credentials",
        });
    }
    const { email, password } = result.data;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                msg: "User not exists",
            });
        }
        const verify = await bcrypt.compare(password, user.password);
        if (!verify) {
            return res.status(404).json({
                msg: "Enter valid Password",
            });
        }
        const token = jwt.sign({
            email: email,
            id: user._id,
        }, process.env.JWT_SECRET);
        return res.status(200).json({
            msg: "Successfully Signed In",
            token: token,
            user: user
        });
    }
    catch (error) {
        console.log(error);
    }
};
//# sourceMappingURL=userController.js.map