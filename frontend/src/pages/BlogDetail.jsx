import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../lib/api';
import CommentSection from '../components/CommentSection';
import ShareButtons from '../components/ShareButtons';
import BlogCard from '../components/BlogCard';
import DOMPurify from 'dompurify';

export default function BlogDetail() {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/api/blogs/${id}`),
      api.get(`/api/blogs/${id}/related`),
    ]).then(([blogRes, relatedRes]) => {
      setBlog(blogRes.data);
      setRelated(relatedRes.data);
    }).catch((err) => {
      console.error('Failed to fetch blog details:', err);
      // We can rely on the condition below: if (!blog) return <p>Blog not found.</p>
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="max-w-3xl mx-auto px-4 py-16 space-y-4">
      <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
      <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
    </div>
  );

  if (!blog) return <p className="text-center py-20 text-gray-400">Blog not found.</p>;

  const pageUrl = window.location.href;

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      {/* Category + title */}
      <span className="text-xs font-semibold uppercase tracking-wide text-indigo-500">{blog.category}</span>
      <h1 className="text-3xl font-extrabold mt-2 mb-3 leading-tight">{blog.title}</h1>
      {blog.subtitle && <p className="text-lg text-gray-500 dark:text-gray-400 mb-6">{blog.subtitle}</p>}

      {/* Meta */}
      <div className="flex items-center gap-3 mb-6 text-sm text-gray-400">
        {blog.author_avatar && <img src={blog.author_avatar} alt="" className="w-8 h-8 rounded-full" />}
        <span>{blog.author_name || 'Admin'}</span>
        <span>·</span>
        <span>{new Date(blog.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
      </div>

      {/* Thumbnail */}
      {blog.thumbnail && (
        <img src={blog.thumbnail} alt={blog.title}
          className="w-full rounded-2xl object-cover max-h-96 mb-8" />
      )}

      {/* Content */}
      <article
        className="prose prose-lg md:prose-xl prose-indigo dark:prose-invert max-w-none prose-img:rounded-xl prose-a:text-indigo-600 dark:prose-a:text-indigo-400 hover:prose-a:text-indigo-500"
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(blog.content) }}
      />

      {/* Share */}
      <div className="mt-10 pt-6 border-t border-gray-200 dark:border-gray-800">
        <ShareButtons url={pageUrl} title={blog.title} />
      </div>

      {/* Comments */}
      <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-800">
        <CommentSection blogId={id} />
      </div>

      {/* Related posts */}
      {related.length > 0 && (
        <section className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
          <h3 className="text-xl font-bold mb-6">Related Posts</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map(b => <BlogCard key={b.id} blog={b} />)}
          </div>
        </section>
      )}
    </main>
  );
}
