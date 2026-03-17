import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import BlogForm from '../../components/BlogForm';

export default function AddBlog() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useUser();

  const handleSubmit = async (formData) => {
    formData.append('authorName', user?.fullName || 'Admin');
    setLoading(true);
    try {
      await api.post('/api/blogs', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Blog created');
      navigate('/admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Link to="/admin" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">← Back</Link>
        <h1 className="text-2xl font-bold">New Blog Post</h1>
      </div>
      <BlogForm onSubmit={handleSubmit} loading={loading} />
    </div>
  );
}
