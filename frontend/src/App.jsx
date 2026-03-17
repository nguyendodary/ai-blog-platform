import { Routes, Route } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { useEffect } from 'react';
import { setAuthToken } from './lib/api';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import BlogDetail from './pages/BlogDetail';
import AdminDashboard from './pages/admin/Dashboard';
import AddBlog from './pages/admin/AddBlog';
import EditBlog from './pages/admin/EditBlog';
import ManageComments from './pages/admin/ManageComments';
import AdminRoute from './components/AdminRoute';

export default function App() {
  const { getToken } = useAuth();

  // Keep Clerk token fresh on every render cycle
  useEffect(() => {
    const refresh = async () => {
      const token = await getToken();
      setAuthToken(token);
    };
    refresh();
    const interval = setInterval(refresh, 55 * 1000); // refresh every 55s
    return () => clearInterval(interval);
  }, [getToken]);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/blog/:id" element={<BlogDetail />} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/add" element={<AdminRoute><AddBlog /></AdminRoute>} />
        <Route path="/admin/edit/:id" element={<AdminRoute><EditBlog /></AdminRoute>} />
        <Route path="/admin/comments" element={<AdminRoute><ManageComments /></AdminRoute>} />
      </Routes>
    </div>
  );
}
