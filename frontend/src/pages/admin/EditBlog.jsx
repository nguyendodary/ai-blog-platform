import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import BlogForm from '../../components/BlogForm';

export default function EditBlog() {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/api/blogs/${id}`).then(r => setBlog(r.data)).catch(() => toast.error('Failed to load blog'));
  }, [id]);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      await api.put(`/api/blogs/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Blog updated');
      navigate('/admin');
    } finally {
      setLoading(false);
    }
  };

  if (!blog) return <div className="flex justify-center items-center h-64">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Link to="/admin" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">← Back</Link>
        <h1 className="text-2xl font-bold">Edit Blog Post</h1>
      </div>
      <BlogForm initial={blog} onSubmit={handleSubmit} loading={loading} />
    </div>
  );
}
