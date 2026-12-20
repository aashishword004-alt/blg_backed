import fs from "fs";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "../uploads/profile"));
    },

    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + path.basename(file.originalname));
    }
});

// Allow image files only
const filterfile = (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed"));
    }
};

// Multer configuration
export const profile = multer({
    storage,
    fileFilter: filterfile,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 mb size
    }
});

// Remove uploaded file
export const removeFile = (filename) => {
    if (!filename) return;

    const filePath = path.join( __dirname,"../uploads/profile",path.basename(filename)
    );

    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }
};