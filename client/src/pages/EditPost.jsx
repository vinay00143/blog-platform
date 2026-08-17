import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import PostEditor from '../components/PostEditor';

const EditPost = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchPost = useCallback(async () => {
    try {
      const res = await api.posts.getBySlug(id); // Uses ID seamlessly
      const postData = res.data;

      // Authorization guard: must be author or admin
      const isAuthor = user && user.id === postData.author.id;
      const isAdmin = user && user.role === 'ADMIN';

      if (!isAuthor && !isAdmin) {
        showToast('You are not authorized to edit this article', 'error');
        navigate('/');
        return;
      }

      setPost(postData);
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Error fetching article details', 'error');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [id, user, navigate, showToast]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  const handleSubmit = async (postData) => {
    setSubmitLoading(true);
    try {
      await api.posts.update(id, postData);
      showToast('Article updated successfully!');
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to update article', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 min-h-screen">
      <div className="text-left space-y-1">
        <h1 className="text-3xl font-black text-slate-950 dark:text-white tracking-tight">
          Edit Article
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Modify your title, rewrite content, or adjust your categories and tags.
        </p>
      </div>

      <PostEditor initialData={post} onSubmit={handleSubmit} loading={submitLoading} />
    </div>
  );
};

export default EditPost;
