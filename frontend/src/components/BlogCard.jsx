import { Link } from 'react-router-dom';

export default function BlogCard({ blog }) {
  return (
    <Link to={`/blog/${blog.id}`}
      className="group flex flex-col rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-shadow bg-white dark:bg-gray-900">
      {blog.thumbnail ? (
        <img src={blog.thumbnail} alt={blog.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
      ) : (
        <div className="w-full h-48 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/40 dark:to-purple-900/40 flex items-center justify-center">
          <span className="text-sm font-medium text-indigo-400 dark:text-indigo-500 opacity-60">No image available</span>
        </div>
      )}
      <div className="p-5 flex flex-col gap-2 flex-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-500">
          {blog.category}
        </span>
        <h2 className="text-lg font-bold leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2">
          {blog.title}
        </h2>
        {blog.subtitle && (
          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{blog.subtitle}</p>
        )}
        <div className="mt-auto pt-3 flex items-center justify-between text-xs text-gray-400">
          <span>{blog.author_name || 'Admin'}</span>
          <span>{new Date(blog.created_at).toLocaleDateString()}</span>
        </div>
      </div>
    </Link>
  );
}
