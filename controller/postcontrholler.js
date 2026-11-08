import Category from "../models/category.js";
import Post from "../models/post.js";
import mongoose from "mongoose";
import { removeFile } from "../services/postupload.js";

export const createPost = async (req, res) => {
    try {
        const { title, excerpt, content, categoryId, authorId, status } = req.body;

        // 1. Check required fields
        if (!title || !excerpt || !content || !categoryId || !authorId) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "All required fields must be provided" }
            ]);
        }

        // 2. Validate category ID
        if (!mongoose.isValidObjectId(categoryId)) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Invalid category ID" }
            ]);
        }
        if (!mongoose.isValidObjectId(authorId)) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Invalid auther_id" }
            ]);
        }
        // 3. Check category exists
        const category = await Category.findById(categoryId);

        if (!category) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Category not found" }
            ]);
        }

        // 4. Generate slug
        const slug = title
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

        // 5. Check duplicate slug
        const existingPost = await Post.findOne({ slug });

        if (existingPost) {
            return res.status(409).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Blog with this title already exists" }
            ]);
        }

        // 6. Validate status
        const postStatus = status || "draft";

        if (!["draft", "published"].includes(postStatus)) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Invalid post status" }
            ]);
        }

        // 7. Get author ID from authentication middleware

        // 8. Create post
        const result = await Post.create({
            title,
            slug,
            excerpt,
            content,
            categoryId,
            authorId,
            status: postStatus,
            coverImage: req.file ? req.file.filename : "",
            publishedAt: postStatus === "published" ? new Date() : null
        });

        // 9. Success response
        return res.status(201).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Blog created successfully" },
            { "data": result }
        ]);

    } catch (error) {
        console.log(error)
        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
};

export const getAllPosts = async (req, res) => {
    try {
        const result = await Post.find({ status: "draft" })
            .populate("categoryId", "name slug")
            .populate("authorId", "name email")

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Published blogs fetched successfully" },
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

export const getPostBySlug = async (req, res) => {
    try {
        const { slug } = req.params;

        const result = await Post.findOne({
            slug: slug,
        })
            .populate("categoryId", "name slug")
            .populate("authorId", "name email");

        if (!result) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Blog not found" }
            ]);
        }

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Blog fetched successfully" },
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

export const updatePost = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, excerpt, content, categoryId, status } = req.body;

        // Validate ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Invalid post ID" }
            ]);
        }

        // Check post exists
        const post = await Post.findById(id);

        if (!post) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Blog not found" }
            ]);
        }

        // Prepare update data
        const updatedData = {};

        if (title !== undefined && title !== "") {
            updatedData.title = title;

            updatedData.slug = title
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "");
        }

        if (excerpt !== undefined && excerpt !== "") {
            updatedData.excerpt = excerpt;
        }

        if (content !== undefined && content !== "") {
            updatedData.content = content;
        }

        if (categoryId !== undefined && categoryId !== "") {
            if (!mongoose.isValidObjectId(categoryId)) {
                return res.status(400).json([
                    { "error": "yes" },
                    { "success": "no" },
                    { "message": "Invalid category ID" }
                ]);
            }

            const category = await Category.findById(categoryId);

            if (!category) {
                return res.status(404).json([
                    { "error": "yes" },
                    { "success": "no" },
                    { "message": "Category not found" }
                ]);
            }

            updatedData.categoryId = categoryId;
        }

        if (status !== undefined && status !== "") {
            if (!["draft", "published"].includes(status)) {
                return res.status(400).json([
                    { "error": "yes" },
                    { "success": "no" },
                    { "message": "Invalid post status" }
                ]);
            }

            updatedData.status = status;

            if (status === "published" && !post.publishedAt) {
                updatedData.publishedAt = new Date();
            }
        }

        // Update cover image if uploaded
        if (req.file) {
            removeFile(post.coverImage);
            updatedData.coverImage = req.file.filename;
        }

        if (Object.keys(updatedData).length === 0) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Please provide at least one field to update" }
            ]);
        }

        // Update post
        const result = await Post.findByIdAndUpdate(
            id,
            { $set: updatedData },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Blog updated successfully" },
            { "data": result }
        ]);

    } catch (error) {

        if (req.file) {
            removeFile(req.file.filename);
        }
        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
};

export const deletePost = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Invalid post ID" }
            ]);
        }

        // 1. Find post
        const post = await Post.findById(id);

        if (!post) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Post not found" }
            ]);
        }

        // 2. Delete post from MongoDB
        await Post.findByIdAndDelete(id);

        // 3. Delete cover image from uploads folder
        if (post.coverImage) {
            removeFile(post.coverImage);
        }

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Post deleted successfully" }
        ]);

    } catch (error) {
        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
};

export const getMyPosts = async (req, res) => {
    try {
        const authorId = req.user.id;

        const result = await Post.find({
            authorId: authorId
        })
        .populate("categoryId", "name slug")
        .populate("authorId", "name email")

          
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