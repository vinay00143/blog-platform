import { Link } from 'react-router-dom';
import { Calendar, Eye, Heart, Clock } from 'lucide-react';

const PostCard = ({ post }) => {
  // Simple reading time estimator (200 words per min)
  const getReadingTime = (text) => {
    if (!text) return 1;
    const words = text.trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 200));
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <article className="group flex flex-col bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      {/* Cover Image Container */}
      <Link to={`/blog/${post.slug}`} className="block relative aspect-video overflow-hidden">
        <img
          src={post.coverImage || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800'}
          alt={post.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {/* Category Badge */}
        <span className="absolute top-4 left-4 inline-flex items-center px-3 py-1 rounded-full text-xs font-bold text-white bg-purple-600/90 backdrop-blur-md shadow-sm">
          {post.category}
        </span>
      </Link>


      {/* Content */}
      <div className="flex-1 flex flex-col p-6">
        {/* Post Metadata */}
        <div className="flex items-center gap-4 text-xs font-semibold text-slate-400 dark:text-slate-500 mb-3">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(post.createdAt)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {getReadingTime(post.content)} min read
          </span>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-slate-950 dark:text-white leading-snug group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors line-clamp-2">
          <Link to={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>

        {/* Excerpt */}
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed flex-1">
          {post.excerpt}
        </p>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-4">
            {post.tags.map((tag, idx) => (
              <span
                key={idx}
                className="text-xs px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Divider */}
        <div className="h-px bg-slate-100 dark:bg-slate-800 my-4" />

        {/* Footer info: Author, views, likes */}
        <div className="flex items-center justify-between">
          {/* Author info */}
          {post.author && (
            <Link to={`/author/${post.author._id || post.author.id}`} className="flex items-center gap-2">
              <img
                src={post.author.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                alt={post.author.name}
                className="w-8 h-8 rounded-full object-cover border border-purple-500/20"
              />
              <div className="text-left">
                <span className="block text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {post.author.name}
                </span>
                <span className="block text-[10px] text-slate-400">
                  @{post.author.username}
                </span>
              </div>
            </Link>
          )}

          {/* Views/Likes count */}
          <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
            <span className="flex items-center gap-1" title="Views">
              <Eye className="w-3.5 h-3.5" />
              {post.views}
            </span>
            <span className="flex items-center gap-1 text-purple-600/90 dark:text-purple-400/90" title="Likes">
              <Heart className="w-3.5 h-3.5 fill-purple-600/10 dark:fill-purple-400/10" />
              {post.likes}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
