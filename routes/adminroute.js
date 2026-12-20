import express from 'express';
import auth from '../services/auth.js';
import { adminDeleteComment, deleteUser, getAllLikes, getAllUsers, getMe, getSingleUser, GetUserPost, updateUser } from '../controller/admincontroller.js';
import admin from '../services/admin.js';
import { getDashboardStats } from '../controller/admindashboard.js';
import { getSingl, recentActivity } from '../controller/recentActivity.js';
import { login } from '../controller/userscontroller.js';
import { getAllComments } from '../controller/commentcontroller.js';
import { getAllPosts } from '../controller/postcontrholler.js';
import { createCategory, deleteCategory, getCategory, listCategory, updateCategory } from '../controller/categorycontroller.js';

const router = express.Router();

router.get('/me/:id',getMe);
router.get('/admin/alluser',auth,admin ,getAllUsers);

// Admin Login
router.post('/admin/login',login);

// Admin dashboard
router.get('/admin/dashboard',auth,admin,getDashboardStats)

// users
router.get('/admin/single/:id'  ,auth,admin,getSingleUser);
router.put('/admin/update/:id',auth,admin,updateUser);
router.delete('/admin/delete/:id',auth,admin,deleteUser);

// user Activity
router.get("/admin/recent-activity", auth,admin,recentActivity);
router.get("/admin/singleuser/:id",auth,admin,getSingl);
router.get("/admin/users/posts",auth,admin,getAllPosts);
router.get("/admin/user/post/:id",auth,admin,GetUserPost);
router.get("/admin/users/comment",auth,admin,getAllComments);
router.delete("/admin/user/delete/comment/:id",auth,admin,adminDeleteComment);
router.get("/admin/users/like",auth,admin,getAllLikes);

// category 
router.get("/admin/category/",auth,admin,listCategory);
router.get('/admin/categoryget/:id',auth,admin,getCategory);
router.post("/admin/create/category",auth,admin,createCategory);
router.put('/admin/updatecategory/:id',auth,admin,updateCategory);
router.delete("/admin/delete/category/:id",auth,admin,deleteCategory);

export default router