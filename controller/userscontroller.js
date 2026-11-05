import dotenv from "dotenv"
dotenv.config()
import User from "../models/users.js";
import argon2 from "argon2";
import { jwt } from "jsonwebtoken";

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
            return res.status(400).json([{'error' : 'yes'},{'success' : 'no'},{'message' : 'input is mising'}]);
        }
        const [user] = await User.findOne({ email });

        if (!user) {
            return res.status(404).json([{'error' : 'yes'},{'success' : 'no'},{'message' : 'user not found'}]);
        }
        const hash = user.password;
        const isMatch = await argon2.verify(hash,password);

        if (!isMatch) {
            return res.status(401).json([{'error' : 'yes'},{'success' : 'no'},{'message' : 'login attempt faild'}]);
        }
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );
        res.status(200).json([
            {'error' : 'no'},
            {'succsess' : 'yes'},
            {'message' : 'login successfully'},{'token' : token},{'id' : user.id}]);

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};
