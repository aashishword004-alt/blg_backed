import Comment from "../models/comment.js";
import Post from "../models/post.js";
import mongoose from "mongoose";

export const addComment = async (req, res) => {
    try {
        const { postId, comment } = req.body;

        // Check required fields
        if (!postId || !comment) {
            return res.status(400).json([
                { error: "yes" },
                { success: "no" },
                { message: "Post ID and comment are required" }
            ]);
        }

        // Validate Post ID
        if (!mongoose.isValidObjectId(postId)) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Invalid Post ID" }
            ]);
        }

        // Check whether post exists and is published
        const post = await Post.findOne({
            _id: postId,
            status: "published"
        });

        if (!post) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Published blog not found" }
            ]);
        }

        // Create comment
        const result = await Comment.create({
            postId: postId,
            authorId: req.user.id,
            comment: comment.trim()
        });

        return res.status(201).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Comment added successfully" },
            { "data": result }
        ]);

    } catch (error) {
        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
};