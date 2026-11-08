import Category from "../models/category.js";
import mongoose from "mongoose";

export const createCategory = async (req, res) => {
    try {

        const { name, slug, description } = req.body;

        if (!name || !slug || !description) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "All fields are required" }
            ]);
        }

        const exist = await Category.findOne({
            $or: [
                { name: name.trim() },
                { slug: slug.trim() }]
        });

        if (exist) {
            return res.status(409).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Category already exists" }
            ]);
        }

        const result = await Category.create({
            name: name.trim(),
            slug: slug.trim(),
            description: description.trim()
        });

        return res.status(201).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Category created successfully" },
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

export const listCategory = async (req, res) => {
    try {

        const result = await Category.find().sort({ createdAt: -1 });

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "total": result.length },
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

export const getCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await Category.findById(id);

        if (!result) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Category not found" }
            ]);
        }

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Category found success fully" },
            { "data": result }
        ]);

    } catch (error) {
        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
}

export const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, slug, description, status } = req.body;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json([{ "error": "yes" }, { "success": "no" }, { "message": "invalid id" }]);
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Category not found" }
            ]);
        }

        const updatedData = {};
      

        if (name !== undefined && name !== "") {
            updatedData.name = name;
        }

        if (slug !== undefined && slug !== "") {
            updatedData.slug = slug;
        }

        if (description !== undefined && description !== "") {
            updatedData.description = description;
        }

        if (status !== undefined && status !== "") {
            updatedData.status = status;
        }

        // updatedData.name = (name !== undefined  && "") ? name : updatedData.name;
        // updatedData.slug = (slug !== undefined && "") ? slug : updatedData.slug;
        // updatedData.description = (description !== undefined && "" )? description : updatedData.description;
        // updatedData.status =( status !== undefined && "" )? status : updatedData.status;


        if (Object.keys(updatedData).length === 0) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Provide at least one field to update" }
            ]);
        }

        const result = await Category.findByIdAndUpdate(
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
            { "message": "Category updated success fully" },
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
}

export const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await Category.findByIdAndDelete(id);

        if (!result) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Category not found" }
            ]);
        }

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Category deleted successfully" }
        ]);

    } catch (error) {
        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
};
