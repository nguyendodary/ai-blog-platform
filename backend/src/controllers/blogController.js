import pool, { dbEnabled } from '../config/db.js';
import { uploadImage, deleteImage } from '../services/cloudinaryService.js';
import { correctGrammar } from '../services/aiService.js';
import { sanitizePlainText, sanitizeRichHtml } from '../utils/sanitize.js';

// GET /api/blogs — list published blogs with optional search + category filter
export async function getBlogs(req, res) {
  if (!dbEnabled) return res.status(503).json({ error: 'Database is not configured (set DATABASE_URL)' });
  try {
    const { search, category, page = 1, limit = 9 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const offset = (pageNum - 1) * limitNum;
    const params = [];
    let where = 'WHERE b.published = true';

    if (category) {
      params.push(category);
      where += ` AND b.category = $${params.length}`;
    }
    if (search) {
      params.push(`%${search}%`);
      where += ` AND (b.title ILIKE $${params.length} OR b.subtitle ILIKE $${params.length})`;
    }

    params.push(limitNum, offset);
    const query = `
      SELECT b.*, u.name AS author_name, u.avatar_url AS author_avatar
      FROM blogs b
      LEFT JOIN users u ON b.author_id = u.id
      ${where}
      ORDER BY b.created_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const countQuery = `SELECT COUNT(*) FROM blogs b ${where}`;
    const [{ rows }, { rows: countRows }] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, params.slice(0, params.length - 2)),
    ]);

    res.json({ blogs: rows, total: parseInt(countRows[0].count), page: pageNum, limit: limitNum });
  } catch (err) {
    console.error('getBlogs error:', err);
    res.status(500).json({ error: 'Failed to fetch blogs' });
  }
}

// GET /api/blogs/:id
export async function getBlogById(req, res) {
  if (!dbEnabled) return res.status(503).json({ error: 'Database is not configured (set DATABASE_URL)' });
  try {
    const { rows } = await pool.query(
      `SELECT b.*, u.name AS author_name, u.avatar_url AS author_avatar
       FROM blogs b LEFT JOIN users u ON b.author_id = u.id
       WHERE b.id = $1`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Blog not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch blog' });
  }
}

// GET /api/blogs/:id/related
export async function getRelatedBlogs(req, res) {
  if (!dbEnabled) return res.status(503).json({ error: 'Database is not configured (set DATABASE_URL)' });
  try {
    const { rows: [blog] } = await pool.query('SELECT category FROM blogs WHERE id = $1', [req.params.id]);
    if (!blog) return res.status(404).json({ error: 'Blog not found' });

    const { rows } = await pool.query(
      `SELECT id, title, subtitle, thumbnail, category, created_at
       FROM blogs WHERE category = $1 AND id != $2 AND published = true
       ORDER BY created_at DESC LIMIT 3`,
      [blog.category, req.params.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch related blogs' });
  }
}

// POST /api/blogs (admin)
export async function createBlog(req, res) {
  if (!dbEnabled) return res.status(503).json({ error: 'Database is not configured (set DATABASE_URL)' });
  try {
    let { title, subtitle, content, category, published } = req.body;
    let thumbnailUrl = null;

    title = sanitizePlainText(title, 500);
    subtitle = sanitizePlainText(subtitle, 1000);
    category = sanitizePlainText(category, 100);

    // Upload thumbnail if provided
    if (req.file) {
      thumbnailUrl = await uploadImage(req.file.buffer);
    }

    // AI grammar correction before saving
    if (content) {
      content = await correctGrammar(content);
    }
    content = sanitizeRichHtml(content);

    // Upsert user record
    await pool.query(
      `INSERT INTO users (id, email, name) VALUES ($1, $2, $3)
       ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name`,
      [req.userId, req.userEmail, req.body.authorName || 'Admin']
    );

    const { rows } = await pool.query(
      `INSERT INTO blogs (title, subtitle, content, category, thumbnail, published, author_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [title, subtitle, content, category, thumbnailUrl, published === true || published === 'true', req.userId]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('createBlog error:', err);
    res.status(500).json({ error: 'Failed to create blog' });
  }
}

// PUT /api/blogs/:id (admin)
export async function updateBlog(req, res) {
  if (!dbEnabled) return res.status(503).json({ error: 'Database is not configured (set DATABASE_URL)' });
  try {
    let { title, subtitle, content, category, published } = req.body;

    const { rows: [existing] } = await pool.query('SELECT * FROM blogs WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Blog not found' });

    title = sanitizePlainText(title, 500);
    subtitle = sanitizePlainText(subtitle, 1000);
    category = sanitizePlainText(category, 100);

    let thumbnailUrl = existing.thumbnail;
    if (req.file) {
      await deleteImage(existing.thumbnail);
      thumbnailUrl = await uploadImage(req.file.buffer);
    }

    if (content) {
      content = await correctGrammar(content);
    }
    content = sanitizeRichHtml(content);

    const { rows } = await pool.query(
      `UPDATE blogs SET title=$1, subtitle=$2, content=$3, category=$4,
       thumbnail=$5, published=$6, updated_at=NOW()
       WHERE id=$7 RETURNING *`,
      [title, subtitle, content, category, thumbnailUrl, published === true || published === 'true', req.params.id]
    );

    res.json(rows[0]);
  } catch (err) {
    console.error('updateBlog error:', err);
    res.status(500).json({ error: 'Failed to update blog' });
  }
}

// DELETE /api/blogs/:id (admin)
export async function deleteBlog(req, res) {
  if (!dbEnabled) return res.status(503).json({ error: 'Database is not configured (set DATABASE_URL)' });
  try {
    const { rows: [blog] } = await pool.query('SELECT thumbnail FROM blogs WHERE id = $1', [req.params.id]);
    if (!blog) return res.status(404).json({ error: 'Blog not found' });

    await deleteImage(blog.thumbnail);
    await pool.query('DELETE FROM blogs WHERE id = $1', [req.params.id]);
    res.json({ message: 'Blog deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete blog' });
  }
}

// GET /api/blogs/admin/all (admin — includes unpublished)
export async function getAllBlogsAdmin(req, res) {
  if (!dbEnabled) return res.status(503).json({ error: 'Database is not configured (set DATABASE_URL)' });
  try {
    const { rows } = await pool.query(
      `SELECT b.*, u.name AS author_name FROM blogs b
       LEFT JOIN users u ON b.author_id = u.id
       ORDER BY b.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch blogs' });
  }
}
