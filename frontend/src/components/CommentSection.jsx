import { useState, useEffect } from 'react';
import { useUser, SignInButton } from '@clerk/clerk-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

export default function CommentSection({ blogId }) {
  const { isSignedIn, user } = useUser();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/api/blogs/${blogId}/comments`)
      .then(r => setComments(r.data))
      .catch(() => {});
  }, [blogId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post(`/api/blogs/${blogId}/comments`, {
        content: text,
        userName: user.fullName,
        userAvatar: user.imageUrl,
      });
      setComments(prev => [data, ...prev]);
      setText('');
      toast.success('Comment posted');
    } catch {
      toast.error('Failed to post comment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mt-12">
      <h3 className="text-xl font-bold mb-6">Comments ({comments.length})</h3>

      {isSignedIn ? (
        <form onSubmit={submit} className="mb-8 flex flex-col gap-3">
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Share your thoughts..."
            rows={3}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button type="submit" disabled={loading}
            className="self-end px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition">
            {loading ? 'Posting...' : 'Post Comment'}
          </button>
        </form>
      ) : (
        <div className="mb-8 p-4 rounded-xl bg-gray-50 dark:bg-gray-900 text-sm text-gray-500 flex items-center gap-3">
          <SignInButton mode="modal">
            <button className="text-indigo-600 font-medium hover:underline">Sign in</button>
          </SignInButton>
          to leave a comment.
        </div>
      )}

      <div className="flex flex-col gap-4">
        {comments.map(c => (
          <div key={c.id} className="flex gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-900">
            {c.user_avatar && (
              <img src={c.user_avatar} alt={c.user_name} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
            )}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold">{c.user_name || 'Anonymous'}</span>
                <span className="text-xs text-gray-400">{new Date(c.created_at).toLocaleDateString()}</span>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300">{c.content}</p>
            </div>
          </div>
        ))}
        {comments.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-6">No comments yet. Be the first!</p>
        )}
      </div>
    </section>
  );
}
