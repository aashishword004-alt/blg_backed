import Category from "../models/category.js";


export const createCategory = async (req, res) => {
    try {

        const { name, slug, description } = req.body;

        if (!name || !slug || !description) {
            return res.status(400).json([
                { error: "yes" },
                { success: "no" },
                { message: "All fields are required" }
            ]);
        }

        const exist = await Category.findOne({
            $or: [
                {name: name.trim()}, 
                { slug: slug.trim() }]
        });

        if (exist) {
            return res.status(409).json([
                { error: "yes" },
                { success: "no" },
                { message: "Category already exists" }
            ]);
        }

        const result = await Category.create({
            name: name.trim(),
            slug: slug.trim(),
            description: description.trim()
        });

        return res.status(201).json([
            { error: "no" },
            { success: "yes" },
            { message: "Category created successfully" },
            { data: result }
        ]);

    } catch (error) {

        return res.status(500).json([
            { error: "yes" },
            { success: "no" },
            { message: error.message }
        ]);

    }
};

export const listcategory = async (req, res) => {
    try {

        const result = await Category.find().sort({ createdAt: -1 });

        return res.status(200).json([
            { error: "no" },
            { success: "yes" },
            { total: result.length },
            { data: result }
        ]);

    } catch (error) {

        return res.status(500).json([
            { error: "yes" },
            { success: "no" },
            { message: error.message }
        ]);
    }
};