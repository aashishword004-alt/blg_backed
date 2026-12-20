import mongoose from "mongoose";
import { type } from "os";

const postSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    excerpt: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    coverImage: {
        type: String,
        default: ""
    },
    categoryname: {
       type:String,
       require:true
    },
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: ["draft", "published"],
        default: "draft"
    },
    publishedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

const Post = mongoose.model("Post", postSchema);

export default Post;