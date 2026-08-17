import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { MessageSquare, Send, Trash2, Edit2, CornerDownRight, X, AlertCircle } from 'lucide-react';
import ConfirmationModal from './ConfirmationModal';

// Recursive Comment Component defined outside parent to maintain state and focus
const CommentNode = ({
  comment,
  isReply = false,
  user,
  isAuthenticated,
  isAdmin,
  replyToId,
  setReplyToId,
  replyContent,
  setReplyContent,
  editingId,
  setEditingId,
  editContent,
  setEditContent,
  handleAddReply,
  handleUpdateComment,
  openDeleteModal,
  formatDate,
}) => {
  const isOwner = user && user.id === comment.author.id;
  const canDelete = isOwner || isAdmin;

  return (
    <div className={`group flex flex-col gap-3 py-4 ${isReply ? 'pl-8 border-l-2 border-slate-100 dark:border-slate-800 ml-4' : 'border-b border-slate-100 dark:border-slate-800'}`}>
      {/* Comment Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={comment.author.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
            alt={comment.author.name}
            className="w-8 h-8 rounded-full object-cover border border-purple-500/20"
          />
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-850 dark:text-slate-200">
                {comment.author.name}
              </span>
              {comment.author.role === 'ADMIN' && (
                <span className="text-[10px] font-black px-1.5 py-0.2 bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-400 rounded">
                  STAFF
                </span>
              )}
            </div>
            <span className="block text-[10px] text-slate-400">
              @{comment.author.username} • {formatDate(comment.createdAt)}
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {isAuthenticated && !isReply && (
            <button
              onClick={() => {
                setReplyToId(comment.id);
                setReplyContent('');
                setEditingId(null);
              }}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-purple-600 font-bold transition-colors px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-855"
            >
              <CornerDownRight className="w-3.5 h-3.5" />
              Reply
            </button>
          )}

          {isOwner && (
            <button
              onClick={() => {
                setEditingId(comment.id);
                setEditContent(comment.content);
                setReplyToId(null);
              }}
              className="p-1 text-slate-450 hover:text-purple-600 transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Edit Comment"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}

          {canDelete && (
            <button
              onClick={() => openDeleteModal(comment.id)}
              className="p-1 text-slate-455 hover:text-rose-600 transition-colors rounded hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Delete Comment"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Comment Content / Editor */}
      {editingId === comment.id ? (
        <form onSubmit={(e) => handleUpdateComment(e, comment.id)} className="space-y-2 pl-11">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows="2"
            className="w-full p-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none"
            required
          />
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-lg text-slate-700 dark:text-slate-350"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-xs font-bold text-white rounded-lg"
            >
              Save
            </button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pl-11 whitespace-pre-line text-left">
          {comment.content}
        </p>
      )}

      {/* Reply Input Form */}
      {replyToId === comment.id && (
        <form onSubmit={(e) => handleAddReply(e, comment.id)} className="space-y-3 pl-11 pt-2">
          <div className="relative">
            <textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              placeholder="Write a reply..."
              rows="2"
              className="w-full p-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/50 dark:bg-slate-900/50 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              required
            />
            <button
              type="button"
              onClick={() => setReplyToId(null)}
              className="absolute top-2.5 right-2 text-slate-400 hover:text-slate-650"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-xs font-bold rounded-lg text-white shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              Reply
            </button>
          </div>
        </form>
      )}

      {/* Recursively Render replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-2 space-y-1">
          {comment.replies.map((reply) => (
            <CommentNode
              key={reply.id}
              comment={reply}
              isReply={true}
              user={user}
              isAuthenticated={isAuthenticated}
              isAdmin={isAdmin}
              replyToId={replyToId}
              setReplyToId={setReplyToId}
              replyContent={replyContent}
              setReplyContent={setReplyContent}
              editingId={editingId}
              setEditingId={setEditingId}
              editContent={editContent}
              setEditContent={setEditContent}
              handleAddReply={handleAddReply}
              handleUpdateComment={handleUpdateComment}
              openDeleteModal={openDeleteModal}
              formatDate={formatDate}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const CommentSection = ({ postId }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyToId, setReplyToId] = useState(null); // ID of comment being replied to
  const [replyContent, setReplyContent] = useState('');
  const [editingId, setEditingId] = useState(null); // ID of comment being edited
  const [editContent, setEditContent] = useState('');

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchComments = useCallback(async () => {
    try {
      const res = await api.comments.getByPost(postId);
      setComments(res.data);
    } catch (err) {
      console.error('Error fetching comments:', err);
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await api.comments.create(postId, { content: newComment });
      setComments((prev) => [...prev, res.data]);
      setNewComment('');
      showToast('Comment posted successfully');
    } catch (err) {
      showToast(err.message || 'Failed to post comment', 'error');
    }
  };

  const handleAddReply = async (e, parentId) => {
    e.preventDefault();
    if (!replyContent.trim()) return;

    try {
      const res = await api.comments.create(postId, { content: replyContent, parentId });
      setComments((prev) => [...prev, res.data]);
      setReplyContent('');
      setReplyToId(null);
      showToast('Reply posted successfully');
    } catch (err) {
      showToast(err.message || 'Failed to post reply', 'error');
    }
  };

  const handleUpdateComment = async (e, commentId) => {
    e.preventDefault();
    if (!editContent.trim()) return;

    try {
      const res = await api.comments.update(commentId, { content: editContent });
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? { ...c, content: res.data.content } : c))
      );
      setEditingId(null);
      setEditContent('');
      showToast('Comment updated');
    } catch (err) {
      showToast(err.message || 'Failed to update comment', 'error');
    }
  };

  const openDeleteModal = (commentId) => {
    setCommentToDelete(commentId);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!commentToDelete) return;
    setDeleteLoading(true);
    try {
      await api.comments.delete(commentToDelete);
      // Remove comment and its child replies from local state
      setComments((prev) =>
        prev.filter((c) => c.id !== commentToDelete && c.parentId !== commentToDelete)
      );
      showToast('Comment deleted');
    } catch (err) {
      showToast(err.message || 'Failed to delete comment', 'error');
    } finally {
      setDeleteLoading(false);
      setDeleteModalOpen(false);
      setCommentToDelete(null);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Build comments tree structure (Flat list to Nested tree)
  const buildCommentTree = () => {
    const map = {};
    const roots = [];

    comments.forEach((c) => {
      map[c.id] = { ...c, replies: [] };
    });

    comments.forEach((c) => {
      if (c.parentId) {
        if (map[c.parentId]) {
          map[c.parentId].replies.push(map[c.id]);
        }
      } else {
        roots.push(map[c.id]);
      }
    });

    return roots;
  };

  const commentTree = buildCommentTree();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
        <h3 className="text-xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-purple-600" />
          <span>Comments ({comments.length})</span>
        </h3>
      </div>

      {/* Main Comment Input */}
      {isAuthenticated ? (
        <form onSubmit={handleAddComment} className="space-y-4">
          <div className="flex gap-3 items-start">
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
              alt={user.name}
              className="w-9 h-9 rounded-full object-cover border border-purple-500/20"
            />
            <div className="flex-1 space-y-3">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Join the discussion... write a comment."
                rows="3"
                className="w-full p-3.5 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white/50 dark:bg-slate-900/50 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-transparent transition-all"
                required
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-xs font-bold rounded-xl text-white shadow-lg shadow-purple-500/10 hover:shadow-purple-500/20 transition-all duration-200"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Post Comment
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 rounded-2xl text-slate-600 dark:text-slate-400">
          <AlertCircle className="w-5 h-5 text-purple-500 shrink-0" />
          <p className="text-sm">
            Please{' '}
            <Link to="/login" className="font-bold text-purple-600 hover:underline">
              Log In
            </Link>{' '}
            or{' '}
            <Link to="/register" className="font-bold text-purple-600 hover:underline">
              Sign Up
            </Link>{' '}
            to join the discussion and leave a comment.
          </p>
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(2)].map((_, idx) => (
            <div key={idx} className="flex gap-4 items-start animate-pulse py-4 border-b border-slate-100">
              <div className="w-8 h-8 bg-slate-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                <div className="h-4 bg-slate-200 rounded w-full"></div>
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-10 text-slate-450 text-sm">
          No comments yet. Be the first to write one!
        </div>
      ) : (
        <div className="space-y-2">
          {commentTree.map((comment) => (
            <CommentNode
              key={comment.id}
              comment={comment}
              user={user}
              isAuthenticated={isAuthenticated}
              isAdmin={isAdmin}
              replyToId={replyToId}
              setReplyToId={setReplyToId}
              replyContent={replyContent}
              setReplyContent={setReplyContent}
              editingId={editingId}
              setEditingId={setEditingId}
              editContent={editContent}
              setEditContent={setEditContent}
              handleAddReply={handleAddReply}
              handleUpdateComment={handleUpdateComment}
              openDeleteModal={openDeleteModal}
              formatDate={formatDate}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Comment"
        message="Are you sure you want to delete this comment? This will also remove any replies nested under it."
        loading={deleteLoading}
      />
    </div>
  );
};

export default CommentSection;
