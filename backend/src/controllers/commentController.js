import pool, { dbEnabled } from '../config/db.js';
import sanitizeHtml from 'sanitize-html';

// GET /api/blogs/:id/comments
export async function getComments(req, res) {
  if (!dbEnabled) return res.status(503).json({ error: 'Database is not configured (set DATABASE_URL)' });
  try {
    const { rows } = await pool.query(
      `SELECT * FROM comments WHERE blog_id = $1 ORDER BY created_at DESC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
}

// POST /api/blogs/:id/comments (authenticated)
export async function addComment(req, res) {
  if (!dbEnabled) return res.status(503).json({ error: 'Database is not configured (set DATABASE_URL)' });
  try {
    const { content } = req.body;
    if (!content?.trim()) return res.status(400).json({ error: 'Comment cannot be empty' });
    if (!req.userEmail) return res.status(400).json({ error: 'Missing email claim in auth token' });

    const safeContent = sanitizeHtml(content.trim(), { allowedTags: [], allowedAttributes: {} });
    const safeName = sanitizeHtml(req.body.userName || 'Anonymous', { allowedTags: [], allowedAttributes: {} }).slice(0, 255);
    const avatar = typeof req.body.userAvatar === 'string' ? req.body.userAvatar : null;

    await pool.query(
      `INSERT INTO users (id, email, name, avatar_url)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, avatar_url = EXCLUDED.avatar_url`,
      [req.userId, req.userEmail, safeName, avatar]
    );

    const { rows } = await pool.query(
      `INSERT INTO comments (blog_id, user_id, user_name, user_avatar, content)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [req.params.id, req.userId, safeName, avatar, safeContent]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add comment' });
  }
}

// DELETE /api/comments/:id (admin)
export async function deleteComment(req, res) {
  if (!dbEnabled) return res.status(503).json({ error: 'Database is not configured (set DATABASE_URL)' });
  try {
    await pool.query('DELETE FROM comments WHERE id = $1', [req.params.id]);
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete comment' });
  }
}

// GET /api/comments/admin (admin — all comments)
export async function getAllComments(req, res) {
  if (!dbEnabled) return res.status(503).json({ error: 'Database is not configured (set DATABASE_URL)' });
  try {
    const { rows } = await pool.query(
      `SELECT c.*, b.title AS blog_title FROM comments c
       JOIN blogs b ON c.blog_id = b.id
       ORDER BY c.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
}
