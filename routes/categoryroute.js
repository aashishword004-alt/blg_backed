import express from "express";
import auth from '../services/auth.js';
import admin from "../services/admin.js";
import {createCategory, listCategory,getCategory, updateCategory, deleteCategory} from "../controller/categorycontroller.js";
const router = express.Router()

router.get('/',listCategory);
//router.get('/:id',getCategory);
// router.post('/updatecategory/:id',auth,admin,updateCategory);
// router.delete('/delete/:id',auth,admin,deleteCategory)




export default router;