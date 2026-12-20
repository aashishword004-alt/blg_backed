import mongoose from "mongoose";

const savedPostSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
        required: true
    }
}, { timestamps: true });

// Prevent the same user from saving the same blog twice
savedPostSchema.index(
    { userId: 1, postId: 1 },
    { unique: true }
);

const SavedPost = mongoose.model("SavedPost", savedPostSchema);

export default SavedPost;