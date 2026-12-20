import jwt from "jsonwebtoken";

const auth = (req, res, next) => {
    try {
        const token = req.headers.authorization;

        if (!token) {
            return res.status(401).json([
                { error: "yes" },
                { success: "no" },
                { message: "Token is required" }
            ]);
        }

        const decoded = jwt.verify(
            token.replace("Bearer ", ""),
            process.env.JWT_SECRET
         );
        // console.log("Decoded Token:", decoded);
        // console.log("User ID:", decoded.id);
        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": "Invalid or expired token" }
        ]);
    }
};

export default auth;