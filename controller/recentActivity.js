
import User from "../models/users.js";
import Post from "../models/post.js";
import Comment from "../models/comment.js";
import Like from "../models/like.js";
import SavedPost from "../models/savepost.js";
import mongoose from "mongoose";

export const recentActivity = async (req, res) => {
    try {

        // 1. Fetch recent registered users
        const users = await User.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .select("name profilePhoto createdAt");

        // 2. Fetch recently published posts
        const posts = await Post.find({ status: "published" })
            .populate("authorId", "name profilePhoto")
            .sort({ publishedAt: -1 })
            .limit(10);

        // 3. Fetch recent comments
        const comments = await Comment.find()
            .populate("authorId", "name profilePhoto")
            .populate("postId", "title")
            .sort({ createdAt: -1 })
            .limit(10);

        // 4. Fetch recent likes
        const likes = await Like.find()
            .populate("userId", "name profilePhoto")
            .populate("postId", "title")
            .sort({ createdAt: -1 })
            .limit(10);

        // 5. Fetch recent saved blogs
        const savedPosts = await SavedPost.find()
            .populate("userId", "name profilePhoto")
            .populate("postId", "title")
            .sort({ createdAt: -1 })
            .limit(10);


        // Combine all activities
        const activities = [

            ...users.map(user => ({
                type: "register",
                message: "registered a new account",
                user: user.name,
                profilePhoto: user.profilePhoto,
                date: user.createdAt
            })),

            ...posts.map(post => ({
                type: "post",
                message: `published a new blog: ${post.title}`,
                user: post.authorId?.name || "Unknown User",
                profilePhoto: post.authorId?.profilePhoto || "",
                date: post.publishedAt || post.createdAt
            })),

            ...comments.map(comment => ({
                type: "comment",
                message: `commented on ${comment.postId?.title || "a blog"}`,
                user: comment.authorId?.name || "Unknown User",
                profilePhoto: comment.authorId?.profilePhoto || "",
                date: comment.createdAt
            })),

            ...likes.map(like => ({
                type: "like",
                message: `liked ${like.postId?.title || "a blog"}`,
                user: like.userId?.name || "Unknown User",
                profilePhoto: like.userId?.profilePhoto || "",
                date: like.createdAt
            })),

            ...savedPosts.map(saved => ({
                type: "save",
                message: `saved ${saved.postId?.title || "a blog"}`,
                user: saved.userId?.name || "Unknown User",
                profilePhoto: saved.userId?.profilePhoto || "",
                date: saved.createdAt
            }))

        ];

        // Sort activities by newest date
        activities.sort((a, b) => {
            return new Date(b.date) - new Date(a.date);
        });

        // Return only latest 10 activities
        const recentActivities = activities.slice(0, 10);

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Recent activities fetched successfully" },
            { "data": recentActivities }
        ]);

    }
    catch (error) {

        console.log(error);

        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": "Unable to fetch recent activities" }
        ]);

    }
};

// user Activity
export const getSingl = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Invalid user ID" }
            ]);
        }

        const user = await User.findById(id).select("-password");

        if (!user) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "User not found" }
            ]);
        }

        const [publishedBlogs, comments, likesGiven, savedBlogs] =
            await Promise.all([
                Post.countDocuments({
                    authorId: id,
                    status: "published"
                }),

                Comment.countDocuments({
                    authorId: id
                }),

                Like.countDocuments({
                    userId: id
                }),

                SavedPost.countDocuments({
                    userId: id
                })
            ]);

        const statistics = {
            publishedBlogs,
            comments,
            likesGiven,
            savedBlogs
        };

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "User fetched successfully" },
            {
                "data": {
                    ...user.toObject(),
                    statistics
                }
            }
        ]);

    } catch (error) {
        console.log(error);

        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": "Internal server error" }
        ]);
    }
};

