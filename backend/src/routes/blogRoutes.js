import { Router } from 'express';
import multer from 'multer';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import {
  getBlogs, getBlogById, getRelatedBlogs,
  createBlog, updateBlog, deleteBlog, getAllBlogsAdmin,
} from '../controllers/blogController.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// Public routes
router.get('/', getBlogs);
router.get('/admin/all', requireAdmin, getAllBlogsAdmin);
router.get('/:id', getBlogById);
router.get('/:id/related', getRelatedBlogs);

// Admin routes
router.post('/', requireAdmin, upload.single('thumbnail'), createBlog);
router.put('/:id', requireAdmin, upload.single('thumbnail'), updateBlog);
router.delete('/:id', requireAdmin, deleteBlog);

export default router;
