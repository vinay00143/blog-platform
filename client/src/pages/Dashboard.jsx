import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import ConfirmationModal from '../components/ConfirmationModal';
import { BookOpen, FileText, Eye, Heart, Plus, Edit3, Trash2, Globe, Calendar } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('published'); // 'published' or 'drafts'

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchUserPosts = useCallback(async () => {
    setLoading(true);
    try {
      // Query both drafts and published by setting status undefined and author = user.id
      const res = await api.posts.getAll({
        author: user.id,
        authorPosts: 'true',
      });
      setPosts(res.data.posts);
    } catch (err) {
      console.error('Error fetching dashboard posts:', err);
      showToast('Failed to load dashboard posts', 'error');
    } finally {
      setLoading(false);
    }
  }, [user.id, showToast]);

  useEffect(() => {
    fetchUserPosts();
  }, [fetchUserPosts]);

  const handlePublish = async (postId) => {
    try {
      await api.posts.publish(postId);
      showToast('Post published successfully!');
      // Update local state status
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, status: 'PUBLISHED' } : p))
      );
    } catch (err) {
      showToast(err.message || 'Failed to publish post', 'error');
    }
  };

  const openDeleteModal = (postId) => {
    setPostToDelete(postId);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!postToDelete) return;
    setDeleteLoading(true);
    try {
      await api.posts.delete(postToDelete);
      showToast('Post deleted successfully');
      setPosts((prev) => prev.filter((p) => p.id !== postToDelete));
    } catch (err) {
      showToast(err.message || 'Failed to delete post', 'error');
    } finally {
      setDeleteLoading(false);
      setDeleteModalOpen(false);
      setPostToDelete(null);
    }
  };

  // Dashboard Stats
  const publishedPosts = posts.filter((p) => p.status === 'PUBLISHED');
  const draftPosts = posts.filter((p) => p.status === 'DRAFT');
  const totalViews = publishedPosts.reduce((sum, p) => sum + p.views, 0);
  const totalLikes = publishedPosts.reduce((sum, p) => sum + p.likes, 0);

  const displayedPosts = activeTab === 'published' ? publishedPosts : draftPosts;

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 min-h-screen">
      
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-left">
        <div>
          <h1 className="text-3xl font-black text-slate-950 dark:text-white tracking-tight">
            Author Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Monitor article views, publish drafts, and write new articles.
          </p>
        </div>
        <Link
          to="/create-post"
          className="inline-flex items-center gap-2 px-5 py-3 bg-purple-600 hover:bg-purple-700 text-sm font-bold text-white rounded-xl shadow-lg shadow-purple-500/10 hover:shadow-purple-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create New Post
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 p-6 rounded-3xl shadow-sm text-left flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Published Posts</span>
            <span className="text-3xl font-black text-slate-900 dark:text-white mt-1 block">{publishedPosts.length}</span>
          </div>
          <div className="p-3 bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 rounded-2xl">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 p-6 rounded-3xl shadow-sm text-left flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Draft Articles</span>
            <span className="text-3xl font-black text-slate-900 dark:text-white mt-1 block">{draftPosts.length}</span>
          </div>
          <div className="p-3 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-2xl">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 p-6 rounded-3xl shadow-sm text-left flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Total Post Views</span>
            <span className="text-3xl font-black text-slate-900 dark:text-white mt-1 block">{totalViews}</span>
          </div>
          <div className="p-3 bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 rounded-2xl">
            <Eye className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 p-6 rounded-3xl shadow-sm text-left flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Post Likes Received</span>
            <span className="text-3xl font-black text-slate-900 dark:text-white mt-1 block">{totalLikes}</span>
          </div>
          <div className="p-3 bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 rounded-2xl">
            <Heart className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Tabs list */}
      <div className="space-y-6">
        <div className="flex border-b border-slate-250 dark:border-slate-800 pb-px gap-6">
          <button
            onClick={() => setActiveTab('published')}
            className={`pb-3 font-bold text-sm border-b-2 transition-all ${
              activeTab === 'published'
                ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Published Posts ({publishedPosts.length})
          </button>
          <button
            onClick={() => setActiveTab('drafts')}
            className={`pb-3 font-bold text-sm border-b-2 transition-all ${
              activeTab === 'drafts'
                ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Drafts ({draftPosts.length})
          </button>
        </div>

        {/* List Grid / Panel */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, idx) => (
              <div key={idx} className="h-16 w-full bg-white dark:bg-slate-900 border rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : displayedPosts.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/40 rounded-3xl p-8 space-y-3">
            <span className="text-3xl">📭</span>
            <h4 className="font-bold text-slate-800 dark:text-slate-200">No {activeTab} posts found</h4>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              {activeTab === 'published'
                ? "You haven't published any articles yet. Create one and make it public!"
                : "You don't have any drafts currently saved."}
            </p>
            {activeTab === 'drafts' && posts.length > 0 && (
              <button
                onClick={() => setActiveTab('published')}
                className="text-purple-600 font-bold text-sm hover:underline"
              >
                View Published Posts
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 rounded-[32px] overflow-hidden shadow-sm">
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {displayedPosts.map((post) => (
                <div key={post.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-all text-left">
                  {/* Thumbnail and Title */}
                  <div className="flex items-start gap-4">
                    <img
                      src={post.coverImage || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=150'}
                      alt={post.title}
                      className="w-16 h-16 rounded-xl object-cover border shrink-0 bg-slate-50"
                    />
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 text-[10px] font-bold border border-purple-500/10">
                          {post.category}
                        </span>
                        {post.status === 'PUBLISHED' ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-600">
                            <Globe className="w-3 h-3" /> Published
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-amber-500">Draft</span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-950 dark:text-white leading-tight hover:underline">
                        <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                      </h3>
                      <div className="flex items-center gap-3 text-xs text-slate-400 font-semibold">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(post.createdAt)}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" /> {post.views} views
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Heart className="w-3.5 h-3.5" /> {post.likes} likes
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-3 self-end md:self-auto">
                    {post.status === 'DRAFT' && (
                      <button
                        onClick={() => handlePublish(post.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white rounded-xl shadow-md transition-all"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        Publish
                      </button>
                    )}
                    
                    <Link
                      to={`/edit-post/${post.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 rounded-xl bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </Link>

                    <button
                      onClick={() => openDeleteModal(post.id)}
                      className="p-2 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-rose-600 hover:border-rose-200 rounded-xl bg-white dark:bg-slate-950 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all"
                      title="Delete Post"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Article"
        message="Are you sure you want to delete this article? This action is permanent, and will also remove all views, likes, and comments related to this post."
        loading={deleteLoading}
      />
    </div>
  );
};

export default Dashboard;
