import mongoose, { Types } from "mongoose";
const contentSchema = new mongoose.Schema({
    title: {
        type: String,
    },
    type: {
        type: String,
        required: true
    },
    link: {
        type: String
    },
    content: {
        type: String
    },
    imageurl: {
        type: String
    },
    tag: [{
            type: String
        }],
    userId: {
        type: Types.ObjectId,
        ref: 'User',
        required: true
    },
}, { timestamps: true });
export const Content = mongoose.model('Content', contentSchema);
//# sourceMappingURL=contentmodel.js.map