import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import PostCard from '../components/PostCard';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';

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

const Posts = () => {
  const [posts, setPosts] = useState([]);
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
        limit: 9, // Larger grid for browsing page
        sort,
        ...(category !== 'All' && { category }),
        ...(search && { search }),
      };

      const res = await api.posts.getAll(params);
      setPosts(res.data.posts);
      setTotalPages(res.data.totalPages || 1);
      setTotalPosts(res.data.totalPosts || 0);
    } catch (err) {
      console.error('Error fetching posts:', err);
    } finally {
      setLoading(false);
    }
  }, [page, category, search, sort]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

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
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 min-h-screen">
      {/* Header info */}
      <div className="text-left space-y-2">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-950 dark:text-white tracking-tight">
          Browse All Articles
        </h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">
          Explore {totalPosts} posts across technology, career guides, programming, and cloud architecture.
        </p>
      </div>

      {/* Filter and search panel */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 p-5 rounded-3xl shadow-sm">
        
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="max-w-xs w-full">
          <div className="relative">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search posts..."
              className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-xs transition-all"
            />
            <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
          </div>
        </form>

        {/* Categories select (mobile) and sorting */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Category</label>
            <select
              value={category}
              onChange={(e) => handleCategorySelect(e.target.value)}
              className="text-xs font-bold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2 text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Sort</label>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="text-xs font-bold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2 text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>
      </div>

      {/* Categories Horizontal Pills (Desktop) */}
      <div className="hidden lg:flex items-center gap-2 overflow-x-auto pb-2 -mb-2 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategorySelect(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 shrink-0 ${
              category === cat
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-purple-500'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, idx) => (
            <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/40 rounded-3xl p-5 space-y-4 animate-pulse">
              <div className="aspect-video w-full bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/3"></div>
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-md w-3/4"></div>
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-full"></div>
              <div className="flex justify-between items-center pt-2">
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800"></div>
                <div className="w-12 h-4 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
              </div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-8 space-y-4 max-w-lg mx-auto shadow-sm animate-fade-in">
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
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {/* Pagination */}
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
    </div>
  );
};

export default Posts;
