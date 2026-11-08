import Like from "../models/like.js";
import Post from "../models/post.js";
import mongoose from "mongoose";

export const addLike = async (req, res) => {
    try {
        const { postId } = req.body;

        // Check required field
        if (!postId) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Post ID is required" }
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

        // Check published post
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

        // Check existing like
        const existingLike = await Like.findOne({
            postId,
            userId: req.user.id
        });

        if (existingLike) {
            return res.status(409).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "You have already liked this blog" }
            ]);
        }

        // Create like
        const result = await Like.create({
            postId,
            userId: req.user.id
        });

        return res.status(201).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Blog liked successfully" },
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