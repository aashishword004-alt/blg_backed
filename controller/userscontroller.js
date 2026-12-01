
import jwt from 'jsonwebtoken';
import User from "../models/users.js";
import argon2 from "argon2";
import crypto from 'crypto';
import sendMail from '../services/mail.js';
import { removeFile } from '../services/profilephoto.js';
import Post from '../models/post.js';

export const register = async (req, res) => {

    try {

        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json(
                [{
                    "error": "yes"
                }, {
                    "success": "no"
                }, { "message": "input is missing" }]);
        }

        const existUser = await User.findOne({ email });

        if (existUser) {
            return res.status(409).json(
                [{
                    "error": "no"
                }, {
                    "success": "no"
                }, { "message": "not valid user !" }]);
        }

        const hashPassword = await argon2.hash(password);

        const user = await User.create({
            name,
            email,
            password: hashPassword
        });

        return res.status(201).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "User registered successfully" },
            { "id": user._id, }
        ]);

    } catch (error) {
        console.log(error)
        return res.status(500).json([{ "error": "yes" }, { "success": "no" }, { "message": "server error" }]);

    }

};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json([{ 'error': 'yes' }, { 'success': 'no' }, { 'message': 'input is mising' }]);
        }
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json([{ 'error': 'yes' }, { 'success': 'no' }, { 'message': 'user not found' }]);
        }

        const isMatch = await argon2.verify(user.password, password);

        if (!isMatch) {
            return res.status(401).json([{ 'error': 'yes' }, { 'success': 'no' }, { 'message': 'login attempt faild' }]);
        }
        const token = jwt.sign({
            id: user._id,
            role: user.role
        }, process.env.JWT_SECRET, {
            expiresIn: "1d"
        });
        return res.status(200).json([
            { 'error': 'no' },
            { 'succsess': 'yes' },
            { 'message': 'login successfully' }, { "token": token }, { 'id': user.id }]);

    } catch (error) {
        console.log(error)
        res.status(500).json([{ "error": "yes" }, { "success": "no" }, { "message": error }]);

    }

};

export const change_password = async (req, res) => {
    try {
        const { oldpassword, newpassword, confirmpassword } = req.body;

        if (!oldpassword || !newpassword || !confirmpassword) {
            return res.status(400).json([
                { error: "yes" },
                { success: "no" },
                { message: "All fields are required" }
            ]);
        }

        if (newpassword !== confirmpassword) {
            return res.status(400).json([
                { error: "yes" },
                { success: "no" },
                { message: "New password and confirm password do not match" }
            ]);
        }


        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json([
                { error: "yes" },
                { success: "no" },
                { message: "User not found" }
            ]);
        }
        const isMatch = await argon2.verify(
            user.password,
            oldpassword
        );


        if (!isMatch) {
            return res.status(401).json([
                { error: "yes" },
                { success: "no" },
                { message: "Current password is incorrect" }
            ]);
        }
        const hashPassword = await argon2.hash(newpassword);

        user.password = hashPassword;
        await user.save();

        return res.status(200).json([
            { error: "no" },
            { success: "yes" },
            { message: "Password changed successfully" }
        ]);

    } catch (error) {
        return res.status(500).json([
            { error: "yes" },
            { success: "no" },
            { message: error.message }
        ]);
    }
};

export const forgot_password = async (req, res) => {
    try {
        let { email } = req.body;
        if (!email) {
            return res.status(400).json([{ 'error': 'yes' }, { 'success': 'no' }, { 'message': 'input is missing' }]);

        }
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json([{ 'error': 'yes' }, { 'success': 'no' }, { 'message': 'user not found' }]);

        }

        const otp = crypto.randomInt(100000, 1000000).toString();
        const hash = await argon2.hash(otp);
        user.password = hash;
        await user.save();
        await sendMail(email, 'Password_reset', otp)
        return res.status(200).json([{ 'error': 'no' }, { 'success': 'yes' }, { 'message': 'password sent in mail' }]);

    }
    catch (error) {
        return res.status(500).json([{ 'error': 'yes' }, { 'success': 'no' }, { 'message': error.message }]);
    }


};

export const uploadProfilePhoto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Profile photo is required" }
            ]);
        }

        const result = await User.findByIdAndUpdate(
            req.user.id,
            {
                profilePhoto: req.file.filename
            },
            { returnDocument: 'after' }
        ).select("-password");

        if (!result) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "User not found" }
            ]);
        }

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Profile photo uploaded successfully" },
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

export const getProfilePhoto = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("profilePhoto");

        if (!user) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "User not found" }
            ]);
        }

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Profile photo fetched successfully" },
            {
                data: {
                    profilePhoto: user.profilePhoto,
                    imageUrl: user.profilePhoto
                        ? `${req.protocol}://${req.get("host")}/uploads/profile/${user.profilePhoto}`
                        : ""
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

export const updateProfilePhoto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Profile photo is required" }
            ]);
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            removeFile(req.file.filename);

            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "User not found" }
            ]);
        }

        // Delete old profile photo
        if (user.profilePhoto) {
            removeFile(user.profilePhoto);
        }

        // Save new profile photo
        user.profilePhoto = req.file.filename;
        await user.save();

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Profile photo uploaded/updated successfully" },
            { "data": user }
        ]);

    } catch (error) {
        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
};

export const deleteProfilePhoto = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "User not found" }
            ]);
        }

        if (!user.profilePhoto) {
            return res.status(404).json([
                { "error": "yes" },
                { "success": "no" },
                { "message": "Profile photo not found" }
            ]);
        }

        removeFile(user.profilePhoto);

        user.profilePhoto = "";
        await user.save();

        return res.status(200).json([
            { "error": "no" },
            { "success": "yes" },
            { "message": "Profile photo deleted successfully" }
        ]);

    } catch (error) {
        return res.status(500).json([
            { "error": "yes" },
            { "success": "no" },
            { "message": error.message }
        ]);
    }
};

export const myPost = async (req, res) => {
    try {
        const { id } = req.params

        const result = await Post.find({authorId : id})
            .populate("categoryname")
            .populate("authorId", "name email profilePhoto")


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