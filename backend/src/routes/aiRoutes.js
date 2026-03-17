import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import { generateContent } from '../controllers/aiController.js';

const router = Router();

router.post('/generate', requireAdmin, generateContent);

export default router;
