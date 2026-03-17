import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { getComments, addComment, deleteComment, getAllComments } from '../controllers/commentController.js';

// Mounted at /api/blogs for blog-scoped comment routes
export const blogCommentRouter = Router();
blogCommentRouter.get('/:id/comments', getComments);
blogCommentRouter.post('/:id/comments', requireAuth, addComment);

// Mounted at /api/comments for admin comment management
export const adminCommentRouter = Router();
adminCommentRouter.get('/admin', requireAdmin, getAllComments);
adminCommentRouter.delete('/:id', requireAdmin, deleteComment);
