import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import PostCard from '../components/PostCard';
import { Calendar, BookOpen, MessageSquare, ArrowLeft } from 'lucide-react';

const AuthorProfile = () => {
  const { id } = useParams();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAuthorData = useCallback(async () => {
    setLoading(true);
    try {
      // Get profile info
      const profileRes = await api.users.getProfile(id);
      setProfile(profileRes.data);

      // Get author posts
      const postsRes = await api.users.getPosts(id);
      setPosts(postsRes.data);
    } catch (err) {
      console.error('Error fetching author profile:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAuthorData();
  }, [fetchAuthorData]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-20 min-h-screen flex flex-col justify-center items-center gap-4 bg-slate-50 dark:bg-slate-950">
        <span className="text-4xl">⚠️</span>
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Author profile not found</h3>
        <Link to="/" className="text-purple-600 font-bold hover:underline">
          Go back home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 pb-20">
      {/* Top Header cover banner */}
      <div className="h-48 bg-gradient-to-r from-purple-700 via-indigo-800 to-slate-900 w-full relative">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-end pb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-bold text-white bg-slate-900/40 border border-white/20 px-3 py-1.5 rounded-xl backdrop-blur-md hover:bg-slate-900/60 transition-colors"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
            Back
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative">
        {/* Profile Card */}
        <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 sm:p-10 border border-slate-200/80 dark:border-slate-800/40 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-6">
            <img
              src={profile.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
              alt={profile.name}
              className="w-28 h-28 rounded-full border-4 border-white dark:border-slate-900 shadow-lg object-cover"
            />
            <div className="flex-1 space-y-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white tracking-tight">
                  {profile.name}
                </h1>
                <span className="text-xs font-semibold text-slate-400">@{profile.username}</span>
              </div>

              {profile.bio && (
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                  {profile.bio}
                </p>
              )}

              {/* Stats badges */}
              <div className="flex flex-wrap justify-center sm:justify-start gap-4 pt-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 rounded-xl text-xs font-bold border border-purple-500/10">
                  <BookOpen className="w-4 h-4" />
                  <span>{profile.postCount} Posts</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-bold border border-indigo-500/10">
                  <MessageSquare className="w-4 h-4" />
                  <span>{profile.commentCount} Comments</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-800/30 text-slate-550 dark:text-slate-400 rounded-xl text-xs font-bold border border-slate-500/10">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {new Date(profile.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Posts Grid */}
        <div className="mt-12 space-y-6">
          <h2 className="text-xl font-black text-slate-950 dark:text-white tracking-tight flex items-center gap-2 text-left">
            <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
            Articles published by {profile.name}
          </h2>

          {posts.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 rounded-[32px]">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                This author hasn't published any articles yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthorProfile;
