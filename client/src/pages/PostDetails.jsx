import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import CommentSection from '../components/CommentSection';
import PostCard from '../components/PostCard';
import { Calendar, Eye, Heart, ArrowLeft, Clock, Share2 } from 'lucide-react';

const PostDetails = () => {
  const { slug } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedPosts, setRelatedPosts] = useState([]);
  
  // Likes state
  const [likesCount, setLikesCount] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);

  const fetchPostDetails = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch post by slug
      const res = await api.posts.getBySlug(slug);
      const postData = res.data;
      setPost(postData);

      // Increment view count on mount (once per session per post)
      const sessionViewKey = `viewed_${postData.id}`;
      if (!sessionStorage.getItem(sessionViewKey)) {
        try {
          const viewRes = await api.posts.view(postData.id);
          setPost((prev) => (prev ? { ...prev, views: viewRes.data.views } : null));
          sessionStorage.setItem(sessionViewKey, 'true');
        } catch (err) {
          console.error('Failed to increment views:', err);
        }
      }

      // Fetch likes status
      const likesRes = await api.posts.getLikes(postData.id);
      setLikesCount(likesRes.data.likes);
      setHasLiked(likesRes.data.hasLiked);

      // Fetch related posts (same category, limit 4, excluding current post)
      try {
        const relatedRes = await api.posts.getAll({ category: postData.category, limit: 4 });
        const list = relatedRes.data.posts.filter((p) => p.id !== postData.id).slice(0, 3);
        setRelatedPosts(list);
      } catch (err) {
        console.error('Error fetching related posts:', err);
      }
    } catch (err) {
      console.error('Error fetching post:', err);
      showToast(err.message || 'Post not found', 'error');
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [slug, navigate, showToast]);

  useEffect(() => {
    fetchPostDetails();
  }, [fetchPostDetails]);

  const handleLikeToggle = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to like this post', 'warning');
      navigate('/login', { state: { from: { pathname: `/blog/${slug}` } } });
      return;
    }

    setLikeLoading(true);
    // Optimistic UI updates
    const origHasLiked = hasLiked;
    const origLikesCount = likesCount;

    setHasLiked(!hasLiked);
    setLikesCount((prev) => (hasLiked ? prev - 1 : prev + 1));

    try {
      if (origHasLiked) {
        // Unlike post
        const res = await api.posts.unlike(post.id);
        setLikesCount(res.data.likes);
        setHasLiked(false);
      } else {
        // Like post
        const res = await api.posts.like(post.id);
        setLikesCount(res.data.likes);
        setHasLiked(true);
      }
    } catch (err) {
      // Revert states on error
      setHasLiked(origHasLiked);
      setLikesCount(origLikesCount);
      showToast(err.message || 'Failed to update like status', 'error');
    } finally {
      setLikeLoading(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    showToast('Post link copied to clipboard!');
  };

  const getReadingTime = (text) => {
    if (!text) return 1;
    const words = text.trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 200));
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-600"></div>
        <p className="text-sm font-semibold text-slate-500">Loading article details...</p>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 pb-20">
      
      {/* Blog Details Cover Header */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-sm font-bold text-slate-500 hover:text-purple-600 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to articles
        </Link>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Title and Category */}
        <div className="space-y-4 text-left">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold text-white bg-purple-600">
            {post.category}
          </span>
          
          <h1 className="text-3xl sm:text-5xl font-black text-slate-950 dark:text-white leading-tight tracking-tight">
            {post.title}
          </h1>

          <p className="text-lg text-slate-500 dark:text-slate-400 italic font-medium leading-relaxed max-w-3xl">
            {post.excerpt}
          </p>

          {/* Author Details and Info */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200/60 dark:border-slate-800/40">
            {post.author && (
              <div className="flex items-center gap-3">
                <img
                  src={post.author.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                  alt={post.author.name}
                  className="w-11 h-11 rounded-full object-cover border border-purple-500/20"
                />
                <div className="text-left">
                  <Link to={`/author/${post.author.id}`} className="block text-sm font-extrabold text-slate-850 dark:text-slate-100 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                    {post.author.name}
                  </Link>
                  <span className="block text-xs text-slate-400">
                    Published on {formatDate(post.createdAt)}
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {getReadingTime(post.content)} min read
              </span>
              <span className="flex items-center gap-1.5">
                <Eye className="w-4 h-4" />
                {post.views} views
              </span>
            </div>
          </div>
        </div>

        {/* Cover Image */}
        <div className="aspect-[21/9] w-full rounded-[32px] overflow-hidden border border-slate-250/20 shadow-md">
          <img
            src={post.coverImage || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200'}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Post Content */}
        <div className="prose-custom max-w-none text-left pt-4">
          <div dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br />') }} />
        </div>

        {/* Tags list */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-6 border-b border-slate-200/50 dark:border-slate-800/40 pb-6">
            {post.tags.map((tag, idx) => (
              <span
                key={idx}
                className="text-xs px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-450 font-bold"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Engagement bar (Like, Share) */}
        <div className="flex items-center justify-between py-4 border-b border-slate-200/50 dark:border-slate-800/40">
          <div className="flex items-center gap-4">
            <button
              onClick={handleLikeToggle}
              disabled={likeLoading}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
                hasLiked
                  ? 'bg-purple-600 border-purple-600 text-white shadow-lg shadow-purple-500/10'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-purple-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${hasLiked ? 'fill-white' : ''}`} />
              <span>Like ({likesCount})</span>
            </button>
            
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-400 hover:border-purple-500 hover:text-purple-600 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>
          </div>
        </div>

        {/* Author Bio Section */}
        {post.author && post.author.bio && (
          <div className="p-6 bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/40 rounded-3xl flex flex-col sm:flex-row items-center gap-4">
            <img
              src={post.author.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
              alt={post.author.name}
              className="w-16 h-16 rounded-full object-cover shrink-0 border border-purple-500/20"
            />
            <div className="text-left space-y-1">
              <span className="block text-[10px] font-black text-purple-600 uppercase tracking-widest">About the Author</span>
              <Link to={`/author/${post.author.id}`} className="text-base font-bold text-slate-850 dark:text-slate-100 hover:underline">
                {post.author.name}
              </Link>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {post.author.bio}
              </p>
            </div>
          </div>
        )}

        {/* Comments Section */}
        <section className="pt-8">
          <CommentSection postId={post.id} />
        </section>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <section className="pt-12 border-t border-slate-200/50 dark:border-slate-800/40 space-y-6">
            <h3 className="text-xl font-bold text-slate-950 dark:text-white tracking-tight flex items-center gap-2">
              <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
              Related Articles
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((rPost) => (
                <PostCard key={rPost.id} post={rPost} />
              ))}
            </div>
          </section>
        )}

      </article>
    </div>
  );
};

export default PostDetails;
