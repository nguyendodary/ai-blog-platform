import { useState, useRef } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import api from '../lib/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['Technology', 'Health', 'Business', 'Science', 'Lifestyle', 'Education'];

const QUILL_MODULES = {
  toolbar: [
    [{ header: [2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['blockquote', 'code-block'],
    ['link'],
    ['clean'],
  ],
};

export default function BlogForm({ initial = {}, onSubmit, loading }) {
  const [form, setForm] = useState({
    title: initial.title || '',
    subtitle: initial.subtitle || '',
    content: initial.content || '',
    category: initial.category || CATEGORIES[0],
    published: initial.published ?? false,
  });
  const [thumbnail, setThumbnail] = useState(null);
  const [preview, setPreview] = useState(initial.thumbnail || null);
  const [generating, setGenerating] = useState(false);
  const fileRef = useRef();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // 5MB limit
    if (file.size > 5 * 1024 * 1024) {
      return toast.error('Image is too large (max 5MB)');
    }

    setThumbnail(file);
    setPreview(URL.createObjectURL(file));
  };

  // AI: generate subtitle + content from title
  const handleGenerate = async () => {
    if (!form.title.trim()) return toast.error('Enter a title first');
    setGenerating(true);
    try {
      const { data } = await api.post('/api/ai/generate', { title: form.title });
      set('subtitle', data.subtitle);
      set('content', data.content);
      toast.success('Content generated');
    } catch {
      toast.error('AI generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      return toast.error('Title and content are required');
    }
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (thumbnail) fd.append('thumbnail', thumbnail);
    
    try {
      await onSubmit(fd);
    } catch (err) {
      console.error('Submission error:', err);
      toast.error(err?.response?.data?.error || 'Failed to save blog');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title + AI button */}
      <div>
        <label className="block text-sm font-medium mb-1">Title</label>
        <div className="flex gap-2">
          <input value={form.title} onChange={e => set('title', e.target.value)} required
            placeholder="Blog title..."
            className="flex-1 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          <button type="button" onClick={handleGenerate} disabled={generating}
            className="px-4 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-medium hover:bg-purple-700 disabled:opacity-50 transition whitespace-nowrap">
            {generating ? '✨ Generating...' : '✨ AI Generate'}
          </button>
        </div>
      </div>

      {/* Subtitle */}
      <div>
        <label className="block text-sm font-medium mb-1">Subtitle</label>
        <input value={form.subtitle} onChange={e => set('subtitle', e.target.value)}
          placeholder="Short description..."
          className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium mb-1">Category</label>
        <select value={form.category} onChange={e => set('category', e.target.value)}
          className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Thumbnail */}
      <div>
        <label className="block text-sm font-medium mb-1">Thumbnail</label>
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => fileRef.current.click()}
            className="px-4 py-2 rounded-xl border border-dashed border-gray-400 dark:border-gray-600 text-sm text-gray-500 hover:border-indigo-500 hover:text-indigo-500 transition">
            {preview ? 'Change image' : 'Upload image'}
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
          {preview && <img src={preview} alt="preview" className="h-16 w-24 object-cover rounded-lg" />}
        </div>
      </div>

      {/* Content editor */}
      <div>
        <label className="block text-sm font-medium mb-1">Content</label>
        <ReactQuill
          theme="snow"
          value={form.content}
          onChange={v => set('content', v)}
          modules={QUILL_MODULES}
          className="rounded-xl overflow-hidden"
          style={{ minHeight: '300px' }}
        />
      </div>

      {/* Published toggle */}
      <label className="flex items-center gap-3 cursor-pointer">
        <div className="relative">
          <input type="checkbox" className="sr-only" checked={form.published}
            onChange={e => set('published', e.target.checked)} />
          <div className={`w-11 h-6 rounded-full transition ${form.published ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-700'}`} />
          <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.published ? 'translate-x-5' : ''}`} />
        </div>
        <span className="text-sm font-medium">{form.published ? 'Published' : 'Draft'}</span>
      </label>

      <button type="submit" disabled={loading}
        className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-50 transition">
        {loading ? 'Saving...' : 'Save Blog'}
      </button>
    </form>
  );
}
