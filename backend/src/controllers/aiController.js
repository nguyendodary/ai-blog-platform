import { generateBlogContent } from '../services/aiService.js';

// POST /api/ai/generate
export async function generateContent(req, res) {
  try {
    const { title } = req.body;
    if (!title?.trim()) return res.status(400).json({ error: 'Title is required' });

    const result = await generateBlogContent(title.trim());
    res.json(result);
  } catch (err) {
    console.error('AI generate error:', err);
    res.status(500).json({ error: 'Failed to generate content' });
  }
}
