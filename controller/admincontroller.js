import User from "../models/users.js";
import jwt from "jsonwebtoken";
import Post from "../models/post.js";
import Comment from "../models/comment.js";
import Like from "../models/like.js";

export const getMe = async (req, res) => {
    try {
     let {id} = req.params 
        const user = await User.findById(id)
            .select("-password");

        if (!user) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "User not found" }
            ]);
        }

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Profile fetched successfully" },
            { "data": user }
        ]);

    } catch (error) {

        console.log(error);

        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": "Unable to fetch profile" }
        ]);
    }
};


export const getAllUsers = async (req, res) => {
    try {
        const result = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Users fetched successfully" },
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

export const getSingleUser = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await User.findById(id).select("-password");

        if (!result) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "User not found" }
            ]);
        }

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "User fetched successfully" },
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

export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, role } = req.body;

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "User not found" }
            ]);
        }

        if (name !== undefined) user.name = name;
        if (email !== undefined) user.email = email;
        if (role !== undefined) user.role = role;

        await user.save();

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "User updated successfully" }
        ]);

    } catch (error) {
        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
};

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "User not found" }
            ]);
        }

        // Prevent admin from deleting their own account
        if (user._id.toString() === req.user.id) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "You cannot delete your own account" }
            ]);
        }

        await User.findByIdAndDelete(id);

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "User deleted successfully" }
        ]);

    } catch (error) {
        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
};


export const GetUserPost = async (req, res) => {
    try {
        const {id} = req.params

        const result = await Post.findById(id)
        .populate("categoryId", "name slug")
        .populate("authorId", "name email profilePhoto")

          
        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "My blogs fetched successfully" },
            { "data": result }
        ]);

    } catch (error) {
        console.log(error);
        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
};


export const adminDeleteComment = async (req, res) => {
    try {

        const { id } = req.params;

        const comment = await Comment.findByIdAndDelete(id);

        if (!comment) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Comment not found" }
            ]);
        }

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


export const getAllLikes = async (req, res) => {
    try {

        const likes = await Like.find()
            .populate("userId", "name email profilePhoto")
            .populate("postId", "title slug")
            .sort({ createdAt: -1 });

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "All likes fetched successfully" },
            { "data": likes }
        ]);

    } catch (error) {

        console.log("Get All Likes Error:", error);

        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
};
