import SavedPost from "../models/savepost.js";
import Post from "../models/post.js";

export const savePost = async (req, res) => {
    try {
        const { postId } = req.params;

        // Check whether post exists
        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json([
                { error: "yes" },
                { success: "no" },
                { message: "Blog not found" }
            ]);
        }

        // Check whether blog is published
        if (post.status !== "published") {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Only published blogs can be saved" }
            ]);
        }

        // Check whether user already saved this blog
        const existing = await SavedPost.findOne({
            userId: req.user.id,
            postId: postId
        });

        if (existing) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Blog already saved" }
            ]);
        }

        // Save blog
        const result = await SavedPost.create({
            userId: req.user.id,
            postId: postId
        });

        return res.status(201).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Blog saved successfully" },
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

export const getSavedPosts = async (req, res) => {
    try {
        const result = await SavedPost.find({
            userId: req.user.id
        })
        .populate("postId")
        .sort({ createdAt: -1 });

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Saved blogs fetched successfully" },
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

export const removeSavedPost = async (req, res) => {
    try {
        const { postId } = req.params;

        const result = await SavedPost.findOneAndDelete({
            userId: req.user.id,
            postId: postId
        });

        if (!result) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Saved blog not found" }
            ]);
        }

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Saved blog removed successfully" }
        ]);

    } catch (error) {
        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
};