import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import PostEditor from '../components/PostEditor';

const CreatePost = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (postData) => {
    setLoading(true);
    try {
      await api.posts.create(postData);
      showToast(
        postData.status === 'PUBLISHED'
          ? 'Post created and published successfully!'
          : 'Draft saved successfully!'
      );
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to create post. Please check required fields.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 min-h-screen">
      <div className="text-left space-y-1">
        <h1 className="text-3xl font-black text-slate-950 dark:text-white tracking-tight">
          Write New Article
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Share your coding tips, software designs, or career guidance with other developers.
        </p>
      </div>

      <PostEditor onSubmit={handleSubmit} loading={loading} />
    </div>
  );
};

export default CreatePost;
