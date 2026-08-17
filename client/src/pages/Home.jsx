import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import PostCard from '../components/PostCard';
import { Search, Calendar, Clock, Eye, Heart, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';

const categories = [
  'All',
  'Technology',
  'Programming',
  'Artificial Intelligence',
  'Web Development',
  'Career',
  'Cloud',
  'Cybersecurity'
];

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [featuredPost, setFeaturedPost] = useState(null);
  const [totalPosts, setTotalPosts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 6,
        sort,
        ...(category !== 'All' && { category }),
        ...(search && { search }),
      };

      const res = await api.posts.getAll(params);
      const fetchedPosts = res.data.posts;
      setPosts(fetchedPosts);
      setTotalPages(res.data.totalPages || 1);
      setTotalPosts(res.data.totalPosts || 0);

      // Handle Featured Post (Only on page 1 and when no category/search is active)
      if (page === 1 && category === 'All' && !search && fetchedPosts.length > 0) {
        // The first post with highest views can be the featured post
        const sortedByViews = [...fetchedPosts].sort((a, b) => b.views - a.views);
        setFeaturedPost(sortedByViews[0]);
        // Remove from the grid list so it doesn't duplicate
        setPosts(fetchedPosts.filter((p) => p.id !== sortedByViews[0].id));
      } else if (page === 1 && (category !== 'All' || search)) {
        setFeaturedPost(null);
      }
    } catch (err) {
      console.error('Error loading posts:', err);
    } finally {
      setLoading(false);
    }
  }, [page, category, search, sort]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // Handle Search submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleCategorySelect = (cat) => {
    setCategory(cat);
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      // Smooth scroll to list top
      document.getElementById('posts-section')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-16 pb-20 transition-colors duration-300">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-purple-950 to-slate-950 text-white py-24 px-4 sm:px-6 lg:px-8 border-b border-purple-900/10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-800/15 via-transparent to-transparent"></div>
        <div className="relative max-w-5xl mx-auto text-center space-y-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-purple-300 bg-purple-900/30 border border-purple-800/35 backdrop-blur-sm">
            🚀 The Local Developer Network
          </span>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-none bg-gradient-to-r from-white via-slate-100 to-purple-200 bg-clip-text text-transparent">
            Build Knowledge. <br />
            Share Your Experience.
          </h1>
          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto font-medium">
            DevBlog is a clean, local full-stack publishing platform for software engineers to write tutorials, talk architecture, and connect.
          </p>

          {/* Search bar inside Hero */}
          <form onSubmit={handleSearchSubmit} className="max-w-md mx-auto pt-4">
            <div className="relative">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search posts, tags, or categories..."
                className="w-full pl-12 pr-24 py-3.5 bg-slate-900/60 border border-slate-800 focus:border-purple-500 rounded-2xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-sm backdrop-blur-md transition-all shadow-xl"
              />
              <Search className="absolute left-4 top-4 text-slate-500 w-5 h-5" />
              <button
                type="submit"
                className="absolute right-2 top-2 px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-xs font-bold rounded-xl text-white shadow-md transition-all"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Main container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Featured Post (Only visible on page 1 with no query) */}
        {featuredPost && !loading && (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-950 dark:text-white tracking-tight flex items-center gap-2">
                <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
                Featured Spotlight
              </h2>
            </div>
            
            <div className="group grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 rounded-[32px] overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300">
              {/* Image side */}
              <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto overflow-hidden relative">
                <Link to={`/blog/${featuredPost.slug}`} className="block w-full h-full">
                  <img
                    src={featuredPost.coverImage || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800'}
                    alt={featuredPost.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  <span className="absolute top-6 left-6 inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold text-white bg-purple-600/95 backdrop-blur-md shadow-md">
                    {featuredPost.category}
                  </span>
                </Link>
              </div>

              {/* Text side */}
              <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between">
                <div className="space-y-4">
                  {/* Meta */}
                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4.5 h-4.5" />
                      {formatDate(featuredPost.createdAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4.5 h-4.5" />
                      {Math.max(1, Math.ceil(featuredPost.content.trim().split(/\s+/).length / 200))} min read
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white leading-tight group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                    <Link to={`/blog/${featuredPost.slug}`}>{featuredPost.title}</Link>
                  </h3>

                  {/* Excerpt */}
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  {/* Author */}
                  {featuredPost.author && (
                    <Link to={`/author/${featuredPost.author._id || featuredPost.author.id}`} className="flex items-center gap-3">
                      <img
                        src={featuredPost.author.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                        alt={featuredPost.author.name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-purple-500/20"
                      />
                      <div className="text-left">
                        <span className="block text-sm font-extrabold text-slate-800 dark:text-slate-200">
                          {featuredPost.author.name}
                        </span>
                        <span className="block text-xs text-slate-400">
                          @{featuredPost.author.username}
                        </span>
                      </div>
                    </Link>
                  )}

                  {/* Likes/Views */}
                  <div className="flex items-center gap-4 text-slate-400 font-bold text-xs">
                    <span className="flex items-center gap-1" title="Views">
                      <Eye className="w-4 h-4" />
                      {featuredPost.views}
                    </span>
                    <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400" title="Likes">
                      <Heart className="w-4 h-4 fill-purple-600/10 dark:fill-purple-400/10" />
                      {featuredPost.likes}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Filter Navigation & Search Section */}
        <section id="posts-section" className="space-y-8 scroll-mt-20">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between border-b border-slate-200/60 dark:border-slate-800/40 pb-6">
            
            {/* Category pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 -mb-2 no-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategorySelect(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 shrink-0 ${
                    category === cat
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-500/10'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-purple-500 dark:hover:border-purple-500'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sort options */}
            <div className="flex items-center gap-2 shrink-0 self-end lg:self-auto">
              <SlidersHorizontal className="w-4 h-4 text-slate-400" />
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Sort by</label>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="text-sm font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-slate-700 dark:text-slate-200"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>

          {/* Posts Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, idx) => (
                <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/40 rounded-3xl p-5 space-y-4 animate-pulse">
                  <div className="aspect-video w-full bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/3"></div>
                  <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-md w-3/4"></div>
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-full"></div>
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-2/3"></div>
                  <div className="flex justify-between items-center pt-2">
                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800"></div>
                    <div className="w-12 h-4 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-8 space-y-4 max-w-lg mx-auto shadow-sm">
              <span className="text-4xl">🔍</span>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No blog posts found</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                We couldn't find any articles matching your filters. Try clearing search or choosing another category.
              </p>
              <button
                onClick={() => {
                  setSearch('');
                  setSearchInput('');
                  setCategory('All');
                  setPage(1);
                }}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-xs font-bold text-white rounded-xl shadow-lg shadow-purple-500/10 transition-all"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && !loading && (
            <div className="flex items-center justify-center gap-4 pt-10 border-t border-slate-100 dark:border-slate-850">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                aria-label="Previous Page"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              
              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                Page {page} of {totalPages}
              </span>

              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === totalPages}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                aria-label="Next Page"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </section>

      </div>
    </div>
  );
};

export default Home;
