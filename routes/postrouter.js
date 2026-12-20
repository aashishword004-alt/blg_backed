import express from 'express';
const router = express.Router();
import auth from '../services/auth.js';
import { postupload } from '../services/postupload.js';
import { createPost, deletePost, getAllPosts, getMyPosts, getPostBySlug, updatePost } from '../controller/postcontrholler.js';

router.post('/create/:authorId' ,postupload.single("coverImage"),createPost);
router.get('/',auth,getAllPosts)
router.get('/my/:id', auth,getMyPosts);
router.get('/:id',auth,getPostBySlug);
router.put('/update/:id',auth ,postupload.single("coverImage"),updatePost);
router.delete('/delete/:id',auth,deletePost);

export default router;
