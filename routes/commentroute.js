import  express from 'express';
import { addComment, deleteComment, getComments, updateComment } from '../controller/commentcontroller.js';
const router = express.Router();
import auth from '../services/auth.js';

router.get('/:postId',getComments);
router.post('/add',auth,addComment);
router.put('/:id',auth,updateComment);
router.delete('/:id',auth,deleteComment);

export default router