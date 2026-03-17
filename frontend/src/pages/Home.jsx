import { useState, useEffect, useCallback } from 'react';
import api from '../lib/api';
import BlogCard from '../components/BlogCard';

const CATEGORIES = ['All', 'Technology', 'Health', 'Business', 'Science', 'Lifestyle', 'Education'];

export default function Home() {
  const [blogs, setBlogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const limit = 9;

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit };
      if (search) params.search = search;
      if (category && category !== 'All') params.category = category;
      const { data } = await api.get('/api/blogs', { params });
      setBlogs(data.blogs);
      setTotal(data.total);
    } catch {
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, category]);

  useEffect(() => { fetchBlogs(); }, [fetchBlogs]);

  // Reset page on filter change
  const handleSearch = (v) => { setSearch(v); setPage(1); };
  const handleCategory = (c) => { setCategory(c === 'All' ? '' : c); setPage(1); };

  const totalPages = Math.ceil(total / limit);

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      {/* Hero */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold mb-3">AI-Powered Blog</h1>
        <p className="text-gray-500 dark:text-gray-400 text-lg">Discover stories, ideas, and insights</p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search blogs..."
          value={search}
          onChange={e => handleSearch(e.target.value)}
          className="w-full max-w-md mx-auto block rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2 justify-center mb-10">
        {CATEGORIES.map(c => (
          <button key={c}
            onClick={() => handleCategory(c)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition
              ${(category === c || (c === 'All' && !category))
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-indigo-100 dark:hover:bg-indigo-900'}`}>
            {c}
          </button>
        ))}
      </div>

      {/* Blog grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
          ))}
        </div>
      ) : blogs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
            <span className="text-4xl">📭</span>
          </div>
          <h3 className="text-xl font-bold mb-2">No blogs found</h3>
          <p className="text-gray-500 max-w-sm">We couldn't find any blogs matching your criteria. Check back later or try a different search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map(b => <BlogCard key={b.id} blog={b} />)}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-10">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition
                ${p === page ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-800 hover:bg-indigo-100 dark:hover:bg-indigo-900'}`}>
              {p}
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
