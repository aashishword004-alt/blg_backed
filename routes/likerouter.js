import express from 'express'
const router = express.Router();
import auth from '../services/auth.js';
import { addLike, getLikeCount, removeLike } from '../controller/likecontroller.js';

router.get('/:postId',auth,getLikeCount);
router.post('/add' ,auth, addLike);
router.delete('/delete/:postId',auth,removeLike);

export default router