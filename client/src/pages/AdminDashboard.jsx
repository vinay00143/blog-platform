import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

import ConfirmationModal from '../components/ConfirmationModal';
import {
  Settings,
  Users,
  BookOpen,
  MessageSquare,
  Eye,
  Trash2,
  Search,
  ChevronLeft,
  ChevronRight,
  Shield,
  FileText,
  UserX
} from 'lucide-react';

const AdminDashboard = () => {
  const { showToast } = useToast();
  
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('stats'); // 'stats', 'users', 'posts', 'comments'
  
  // Search and paginations for lists
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [listLoading, setListLoading] = useState(false);

  // Lists state
  const [usersList, setUsersList] = useState([]);
  const [postsList, setPostsList] = useState([]);
  const [commentsList, setCommentsList] = useState([]);

  // Modals state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteType, setDeleteType] = useState(''); // 'user', 'post', 'comment'
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Fetch admin stats
  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const res = await api.admin.getStats();
      setStats(res.data);
    } catch (err) {
      console.error(err);
      showToast('Failed to load system statistics', 'error');
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Fetch lists based on active tab and filters
  const fetchTabData = useCallback(async () => {
    if (activeTab === 'stats') return;
    setListLoading(true);
    try {
      const params = { page, limit: 10, search };
      
      if (activeTab === 'users') {
        const res = await api.admin.getUsers(params);
        setUsersList(res.data.users);
        setTotalPages(res.data.totalPages || 1);
      } else if (activeTab === 'posts') {
        const res = await api.admin.getPosts(params);
        setPostsList(res.data.posts);
        setTotalPages(res.data.totalPages || 1);
      } else if (activeTab === 'comments') {
        const res = await api.admin.getComments({ page, limit: 10 });
        setCommentsList(res.data.comments);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load dashboard data', 'error');
    } finally {
      setListLoading(false);
    }
  }, [activeTab, page, search, showToast]);

  useEffect(() => {
    fetchTabData();
  }, [fetchTabData]);

  // Tab click triggers
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearch('');
    setSearchInput('');
    setPage(1);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  // Open delete moderators
  const openDeleteModal = (id, type) => {
    setItemToDelete(id);
    setDeleteType(type);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    setDeleteLoading(true);
    try {
      if (deleteType === 'user') {
        await api.admin.deleteUser(itemToDelete);
        setUsersList((prev) => prev.filter((u) => u.id !== itemToDelete));
        showToast('User and all their data deleted successfully');
      } else if (deleteType === 'post') {
        await api.admin.deletePost(itemToDelete);
        setPostsList((prev) => prev.filter((p) => p.id !== itemToDelete));
        showToast('Article and associated comments/likes deleted successfully');
      } else if (deleteType === 'comment') {
        await api.admin.deleteComment(itemToDelete);
        setCommentsList((prev) => prev.filter((c) => c.id !== itemToDelete));
        showToast('Comment and its replies deleted successfully');
      }
      // Re-trigger stats count update
      fetchStats();
    } catch (err) {
      showToast(err.message || 'Moderation deletion failed', 'error');
    } finally {
      setDeleteLoading(false);
      setDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 min-h-screen">
      {/* Header */}
      <div className="text-left space-y-1 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-950 dark:text-white tracking-tight flex items-center gap-2">
            <Shield className="w-8 h-8 text-purple-600" />
            <span>Admin Control Panel</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            System administration, content moderation, and metrics tracking.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 pb-px gap-6">
        {[
          { id: 'stats', label: 'Overview Metrics', icon: Settings },
          { id: 'users', label: 'Manage Users', icon: Users },
          { id: 'posts', label: 'Manage Posts', icon: BookOpen },
          { id: 'comments', label: 'Manage Comments', icon: MessageSquare },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={`pb-3 flex items-center gap-1.5 font-bold text-sm border-b-2 transition-all ${
              activeTab === tab.id
                ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <tab.icon className="w-4.5 h-4.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Contents */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          {statsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, idx) => (
                <div key={idx} className="h-28 bg-white dark:bg-slate-900 border rounded-3xl animate-pulse"></div>
              ))}
            </div>
          ) : stats ? (
            <>
              {/* Stat grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 p-6 rounded-3xl shadow-sm text-left flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Total Users</span>
                    <span className="text-3xl font-black text-slate-900 dark:text-white mt-1 block">{stats.totalUsers}</span>
                  </div>
                  <div className="p-3 bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 rounded-2xl">
                    <Users className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 p-6 rounded-3xl shadow-sm text-left flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Total Posts</span>
                    <span className="text-3xl font-black text-slate-900 dark:text-white mt-1 block">{stats.totalPosts}</span>
                    <span className="text-[10px] font-bold text-slate-400 block mt-1">
                      {stats.publishedPosts} Published • {stats.draftPosts} Drafts
                    </span>
                  </div>
                  <div className="p-3 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                    <BookOpen className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 p-6 rounded-3xl shadow-sm text-left flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Total Comments</span>
                    <span className="text-3xl font-black text-slate-900 dark:text-white mt-1 block">{stats.totalComments}</span>
                  </div>
                  <div className="p-3 bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 rounded-2xl">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 p-6 rounded-3xl shadow-sm text-left flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Total Page Views</span>
                    <span className="text-3xl font-black text-slate-900 dark:text-white mt-1 block">{stats.totalViews}</span>
                  </div>
                  <div className="p-3 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                    <Eye className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Notice Banner */}
              <div className="p-6 bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-300 rounded-[24px] text-left">
                <h4 className="font-bold text-base">Security Warning</h4>
                <p className="text-sm mt-1 leading-relaxed">
                  As an administrator, you have access to read, modify, and delete resources across the system. Deletions propagate through cascade constraints, clearing posts, comments, and likes. Exercise discretion.
                </p>
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="max-w-xs text-left">
            <div className="relative">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search users..."
                className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none"
              />
              <Search className="absolute left-3 top-2.5 text-slate-450 w-4 h-4" />
            </div>
          </form>

          {/* List panel */}
          {listLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, idx) => (
                <div key={idx} className="h-14 bg-slate-100 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : usersList.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-sm">No users matching query.</div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[24px] overflow-hidden shadow-sm">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 text-xs font-bold uppercase border-b border-slate-200/50 dark:border-slate-800/40">
                    <th className="p-4">User</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Joined</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {usersList.map((usr) => (
                    <tr key={usr.id} className="text-sm hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={usr.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                          alt={usr.name}
                          className="w-8 h-8 rounded-full object-cover border"
                        />
                        <div>
                          <span className="block font-bold text-slate-800 dark:text-slate-200">{usr.name}</span>
                          <span className="block text-[10px] text-slate-400">@{usr.username}</span>
                        </div>
                      </td>
                      <td className="p-4 text-slate-600 dark:text-slate-400">{usr.email}</td>
                      <td className="p-4">
                        <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-extrabold ${usr.role === 'ADMIN' ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                          {usr.role}
                        </span>
                      </td>
                      <td className="p-4 text-slate-400 text-xs">{formatDate(usr.createdAt)}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => openDeleteModal(usr.id, 'user')}
                          className="p-1 text-slate-450 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded transition-colors"
                          title="Delete User"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Posts Tab */}
      {activeTab === 'posts' && (
        <div className="space-y-6">
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="max-w-xs text-left">
            <div className="relative">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search posts..."
                className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none"
              />
              <Search className="absolute left-3 top-2.5 text-slate-450 w-4 h-4" />
            </div>
          </form>

          {/* List panel */}
          {listLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, idx) => (
                <div key={idx} className="h-14 bg-slate-100 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : postsList.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-sm">No posts matching query.</div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[24px] overflow-hidden shadow-sm">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 text-xs font-bold uppercase border-b border-slate-200/50 dark:border-slate-800/40">
                    <th className="p-4">Post</th>
                    <th className="p-4">Author</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Views/Likes</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {postsList.map((post) => (
                    <tr key={post.id} className="text-sm hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                      <td className="p-4 max-w-xs">
                        <span className="block font-bold text-slate-800 dark:text-slate-200 truncate hover:underline">
                          <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer">{post.title}</a>
                        </span>
                        <span className="block text-[10px] text-slate-400">{formatDate(post.createdAt)}</span>
                      </td>
                      <td className="p-4">
                        {post.author ? (
                          <div>
                            <span className="block font-bold text-slate-700 dark:text-slate-300">{post.author.name}</span>
                            <span className="block text-[10px] text-slate-400">@{post.author.username}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-xs">Unknown Author</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-xs text-slate-600 dark:text-slate-400 font-semibold">
                          {post.category}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${post.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30' : 'bg-amber-100 text-amber-700 dark:bg-amber-950/30'}`}>
                          {post.status}
                        </span>
                      </td>
                      <td className="p-4 text-xs font-semibold text-slate-550 dark:text-slate-400">
                        {post.views} views • {post.likes} likes
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => openDeleteModal(post.id, 'post')}
                          className="p-1 text-slate-450 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded transition-colors"
                          title="Delete Post"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Comments Tab */}
      {activeTab === 'comments' && (
        <div className="space-y-6">
          {listLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, idx) => (
                <div key={idx} className="h-14 bg-slate-100 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : commentsList.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-sm">No comments moderation logs.</div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[24px] overflow-hidden shadow-sm">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 text-xs font-bold uppercase border-b border-slate-200/50 dark:border-slate-800/40">
                    <th className="p-4">Author</th>
                    <th className="p-4">Comment</th>
                    <th className="p-4">Article</th>
                    <th className="p-4">Date</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {commentsList.map((comment) => (
                    <tr key={comment.id} className="text-sm hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                      <td className="p-4 flex items-center gap-2 max-w-[150px]">
                        <img
                          src={comment.author?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                          alt={comment.author?.name}
                          className="w-7 h-7 rounded-full object-cover shrink-0"
                        />
                        <div className="truncate">
                          <span className="block font-bold text-slate-700 dark:text-slate-200 truncate">{comment.author?.name || 'Unknown'}</span>
                          <span className="block text-[10px] text-slate-400 truncate">@{comment.author?.username}</span>
                        </div>
                      </td>
                      <td className="p-4 max-w-sm">
                        <p className="text-slate-700 dark:text-slate-350 line-clamp-2 leading-snug">{comment.content}</p>
                      </td>
                      <td className="p-4 max-w-xs">
                        {comment.post ? (
                          <Link to={`/blog/${comment.post.slug}`} target="_blank" className="font-semibold text-purple-650 hover:underline block truncate">
                            {comment.post.title}
                          </Link>
                        ) : (
                          <span className="text-slate-450 text-xs italic">Orphan Post</span>
                        )}
                      </td>
                      <td className="p-4 text-slate-400 text-xs">{formatDate(comment.createdAt)}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => openDeleteModal(comment.id, 'comment')}
                          className="p-1 text-slate-450 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded transition-colors"
                          title="Delete Comment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Pagination controls for list subtabs */}
      {activeTab !== 'stats' && totalPages > 1 && !listLoading && (
        <div className="flex items-center justify-center gap-4 pt-4">
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1}
            className="p-2 border rounded-lg disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-800 bg-white dark:bg-slate-900"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-slate-500">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages}
            className="p-2 border rounded-lg disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-800 bg-white dark:bg-slate-900"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Global Deletion Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        title={`Delete System ${deleteType.toUpperCase()}`}
        message={
          deleteType === 'user'
            ? 'WARNING: Are you sure you want to delete this user account? This will cascade-delete all their written posts, likes, and comments. This action cannot be undone.'
            : deleteType === 'post'
            ? 'Are you sure you want to delete this blog post from the system? This will also wipe its comment section.'
            : 'Are you sure you want to moderate and delete this comment? Nested replies will also be removed.'
        }
        loading={deleteLoading}
      />
    </div>
  );
};

export default AdminDashboard;
