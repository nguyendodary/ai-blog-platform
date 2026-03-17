import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function ManageComments() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/comments/admin')
      .then(r => setComments(r.data))
      .catch(() => toast.error('Failed to load comments'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this comment?')) return;
    try {
      await api.delete(`/api/comments/${id}`);
      setComments(prev => prev.filter(c => c.id !== id));
      toast.success('Comment deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Link to="/admin" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">← Back</Link>
        <h1 className="text-2xl font-bold">Manage Comments</h1>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map(c => (
            <div key={c.id} className="flex items-start justify-between gap-4 p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-sm font-semibold">{c.user_name || 'Anonymous'}</span>
                  <span className="text-xs text-gray-400">on</span>
                  <Link to={`/blog/${c.blog_id}`} className="text-xs text-indigo-500 hover:underline truncate max-w-xs">
                    {c.blog_title}
                  </Link>
                  <span className="text-xs text-gray-400">{new Date(c.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">{c.content}</p>
              </div>
              <button onClick={() => handleDelete(c.id)}
                className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900 text-red-600 dark:text-red-300 text-xs font-medium hover:bg-red-100 transition">
                Delete
              </button>
            </div>
          ))}
          {comments.length === 0 && (
            <p className="text-center text-gray-400 py-16">No comments yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
