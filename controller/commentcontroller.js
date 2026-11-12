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

export const getComments = async (req, res) => {
    try {
        const { postId } = req.params;

        if (!mongoose.isValidObjectId(postId)) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Invalid Post ID" }
            ]);
        }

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

        const result = await Comment.find({ postId })
            .populate("authorId", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Comments fetched successfully" },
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

export const updateComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { comment } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Invalid Comment ID" }
            ]);
        }

        if (!comment || !comment.trim()) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Comment is required" }
            ]);
        }

        const result = await Comment.findByIdAndUpdate(
            id,
            { $set: { comment: comment.trim() } },
            { returnDocument: 'after', runValidators: true }
        );

        if (!result) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Comment not found" }
            ]);
        }

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Comment updated successfully" },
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

export const deleteComment = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Invalid Comment ID" }
            ]);
        }

        const comment = await Comment.findById(id);

        if (!comment) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Comment not found" }
            ]);
        }

        // Check comment ownership
        if (comment.authorId.toString() !== req.user.id) {
            return res.status(403).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "You cannot delete another user's comment" }
            ]);
        }

        await Comment.findByIdAndDelete(id);

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Comment deleted successfully" }
        ]);

    } catch (error) {
        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
};

export const getAllComments = async (req, res) => {
    try {

        const comments = await Comment.find()
            .populate("authorId", "name email profilePhoto")
            .populate("postId", "title slug")
            .sort({ createdAt: -1 });

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "All comments fetched successfully" },
            { "data": comments }
        ]);

    } catch (error) {

        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);

    }
};
