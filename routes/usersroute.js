import express from "express";
import { register,login,change_password, forgot_password, uploadProfilePhoto, getProfilePhoto, deleteProfilePhoto, updateProfilePhoto, myPost } from "../controller/userscontroller.js";
import auth from "../services/auth.js";
import { profile } from "../services/profilephoto.js";
import { getAllUsers, getSingleUser, GetUserPost } from "../controller/admincontroller.js";
import { getSingl } from "../controller/recentActivity.js";
const router = express.Router();

router.get("/",getAllUsers);
router.get('/me/:id',auth,getSingleUser);
router.get('/user/:id',auth,getSingl);
router.get('/post/:id',myPost);
router.post("/register", register);
router.post("/login",login);
router.put('/chnage_password',auth,change_password);
router.put('/forgot_password',forgot_password);
router.get('/',auth,getProfilePhoto);
router.post('/profilephoto',auth,profile.single('profilePhoto'),uploadProfilePhoto);
router.put('/update-profilephoto',auth,profile.single('profilePhoto'),updateProfilePhoto);
router.delete('/delete-profilephoto',auth,deleteProfilePhoto);

export default router;