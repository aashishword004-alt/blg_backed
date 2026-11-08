import Category from "../models/category.js";
import Post from "../models/post.js";
import mongoose from "mongoose";


export const createPost =  async (req, res) => {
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