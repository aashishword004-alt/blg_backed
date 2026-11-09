import User from "../models/users.js";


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