import express from 'express';
const router =express.Router();
import { getSavedPosts, removeSavedPost, savePost } from '../controller/savedpostcontroller.js';
import auth from '../services/auth.js';

router.post('/post/:postId',auth,savePost);
router.get('/save/post',auth,getSavedPosts);
router.delete('/:postId',auth,removeSavedPost);


export default router;