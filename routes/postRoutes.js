import express from 'express';

import {
    createPost, 
    listPosts, 
    getPost, 
    updatePost, 
    deletePost
} from '../controllers/postController.js';

const router = express.Router();

router.post('/', createPost); // Create a new post

router.get('/', listPosts); 

router.get('/:id', getPost);

router.patch('/:id', updatePost);

router.delete('/:id', deletePost);

export default router;
    