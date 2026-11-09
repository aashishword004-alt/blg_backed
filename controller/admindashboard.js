import User from "../models/users.js";
import Post from "../models/post.js";
import Category from "../models/category.js";
import Comment from "../models/comment.js";
import Like from "../models/like.js";

export const getDashboardStats = async (req, res) => {
    try {
        const [
            totalUsers,
            totalPosts,
            publishedPosts,
            draftPosts,
            totalCategories,
            totalComments,
            totalLikes
        ] = await Promise.all([
            User.countDocuments(),
            Post.countDocuments(),
            Post.countDocuments({ status: "published" }),
            Post.countDocuments({ status: "draft" }),
            Category.countDocuments(),
            Comment.countDocuments(),
            Like.countDocuments()
        ]);

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Dashboard statistics fetched successfully" },
            {
                data: {
                    totalUsers,
                    totalPosts,
                    publishedPosts,
                    draftPosts,
                    totalCategories,
                    totalComments,
                    totalLikes
                }
            }
        ]);

    } catch (error) {
        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
};