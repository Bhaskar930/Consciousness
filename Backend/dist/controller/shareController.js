import z from "zod";
import { nanoid } from "nanoid";
import { Link } from "../models/linkmodel.js";
import { Content } from "../models/contentmodel.js";
import User from "../models/userModel.js";
export const shareSchema = z.object({
    share: z.boolean(),
});
export const shareBrain = async (req, res) => {
    console.log("from shareBrain");
    const validation = shareSchema.safeParse(req.body);
    if (!validation.success) {
        res.status(400).json({
            message: "Invalid Share parameter",
        });
        return;
    }
    const { share } = validation.data;
    if (share) {
        //@ts-ignore
        const content = await Link.findOne({ userId: req.userId });
        if (content) {
            res.json({ hash: content.hash });
            return;
        }
        const hash = nanoid(10);
        await Link.create({
            //@ts-ignore
            userId: req.userId,
            hash: hash,
        });
        res.json({
            hash,
        });
    }
    else {
        await Link.deleteOne({
            //@ts-ignore
            userId: req.userId,
        });
        res.json({
            msg: "Link removed",
        });
    }
};
export const getBrainBySharedLink = async (req, res) => {
    const hash = req.params.shareLink;
    const link = await Link.findOne({ hash });
    if (!link) {
        res.status(411).json({
            message: "Sorry incorrect input",
        });
        return;
    }
    const content = await Content.find({
        userId: link.userId
    });
    const user = await User.findOne({
        _id: link.userId
    });
    if (!user) {
        res.status(411).json({
            message: "user not found, error should ideally not happen",
        });
        return;
    }
    res.json({
        username: user.username,
        content: content,
    });
};
//# sourceMappingURL=shareController.js.map