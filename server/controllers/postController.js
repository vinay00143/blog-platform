const Post = require('../models/Post');
const Like = require('../models/Like');
const User = require('../models/User');

// @desc    Get all posts (with search, filter, sort, pagination)
// @route   GET /api/posts
// @access  Public
const getPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 9;
    const skip = (page - 1) * limit;

    // Build query object
    let query = { status: 'PUBLISHED' }; // Publicly list only published posts by default

    // If requesting drafts specifically, verify authentication and ownership
    if (req.query.status === 'DRAFT' || req.query.authorPosts === 'true') {
      if (!req.query.author) {
        return res.status(400).json({
          success: false,
          message: 'Author parameter is required to view drafts/private posts',
        });
      }
      
      // Check if user is requesting their own posts
      const isOwner = req.user && req.user.id === req.query.author;
      const isAdmin = req.user && req.user.role === 'ADMIN';

      if (isOwner || isAdmin) {
        // Owner or Admin can view both draft and published posts
        query = { author: req.query.author };
        if (req.query.status) {
          query.status = req.query.status;
        }
      } else {
        // Other users can only view published posts of this author
        query = { author: req.query.author, status: 'PUBLISHED' };
      }
    } else {
      // General filters
      if (req.query.author) {
        query.author = req.query.author;
      }
      if (req.query.category) {
        query.category = new RegExp('^' + req.query.category.trim() + '$', 'i');
      }
      if (req.query.tag) {
        query.tags = new RegExp('^' + req.query.tag.trim() + '$', 'i');
      }
    }

    // Text search filter
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { content: searchRegex },
        { category: searchRegex },
        { tags: searchRegex },
      ];
    }

    // Determine sorting
    let sortOption = { createdAt: -1 }; // default newest
    if (req.query.sort === 'oldest') {
      sortOption = { createdAt: 1 };
    } else if (req.query.sort === 'popular') {
      sortOption = { views: -1, createdAt: -1 };
    }

    const totalPosts = await Post.countDocuments(query);
    const posts = await Post.find(query)
      .populate('author', 'name username avatar')
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: {
        posts,
        totalPosts,
        currentPage: page,
        totalPages: Math.ceil(totalPosts / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single post by slug
// @route   GET /api/posts/:slug
// @access  Public
const getPostBySlug = async (req, res, next) => {
  try {
    const isObjectId = req.params.slug.match(/^[0-9a-fA-F]{24}$/);
    const query = isObjectId ? { _id: req.params.slug } : { slug: req.params.slug };

    const post = await Post.findOne(query)
      .populate('author', 'name username avatar bio');


    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    // If it's a draft, make sure only the author or an admin can access it
    if (post.status === 'DRAFT') {
      const isOwner = req.user && req.user.id === post.author._id.toString();
      const isAdmin = req.user && req.user.role === 'ADMIN';
      if (!isOwner && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to view this draft',
        });
      }
    }

    res.status(200).json({
      success: true,
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res, next) => {
  try {
    const { title, content, excerpt, coverImage, category, tags, status } = req.body;

    // Validation
    if (!title || title.trim().length < 3) {
      return res.status(400).json({ success: false, message: 'Title is required (min 3 chars)' });
    }
    if (!content || content.trim().length < 10) {
      return res.status(400).json({ success: false, message: 'Content is required (min 10 chars)' });
    }
    if (!category) {
      return res.status(400).json({ success: false, message: 'Category is required' });
    }

    // Generate automated excerpt if not provided
    const postExcerpt = excerpt || content.substring(0, 150).replace(/<[^>]*>/g, '') + '...';

    const post = await Post.create({
      title,
      content,
      excerpt: postExcerpt,
      coverImage: coverImage || '',
      category,
      tags: tags || [],
      status: status || 'DRAFT',
      author: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private
const updatePost = async (req, res, next) => {
  try {
    let post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    // Check ownership or Admin role
    const isOwner = post.author.toString() === req.user.id;
    const isAdmin = req.user.role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this post',
      });
    }

    const { title, content, excerpt, coverImage, category, tags, status } = req.body;

    if (title) post.title = title;
    if (content) {
      post.content = content;
      if (!excerpt) {
        post.excerpt = content.substring(0, 150).replace(/<[^>]*>/g, '') + '...';
      }
    }
    if (excerpt !== undefined) post.excerpt = excerpt;
    if (coverImage !== undefined) post.coverImage = coverImage;
    if (category) post.category = category;
    if (tags) post.tags = tags;
    if (status) post.status = status;

    await post.save();

    res.status(200).json({
      success: true,
      message: 'Post updated successfully',
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    // Check ownership or Admin role
    const isOwner = post.author.toString() === req.user.id;
    const isAdmin = req.user.role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this post',
      });
    }

    await post.deleteOne();

    // Clean up related Likes and Comments
    await Like.deleteMany({ post: post._id });
    // Note: Comments cleanup could be added here
    const Comment = require('../models/Comment');
    await Comment.deleteMany({ post: post._id });

    res.status(200).json({
      success: true,
      message: 'Post and its comments/likes deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Publish a draft post
// @route   POST /api/posts/:id/publish
// @access  Private
const publishPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    const isOwner = post.author.toString() === req.user.id;
    const isAdmin = req.user.role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to publish this post',
      });
    }

    post.status = 'PUBLISHED';
    await post.save();

    res.status(200).json({
      success: true,
      message: 'Post published successfully',
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Increment post view count
// @route   POST /api/posts/:id/view
// @access  Public
const incrementViews = async (req, res, next) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    res.status(200).json({
      success: true,
      data: { views: post.views },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Like a post
// @route   POST /api/posts/:id/like
// @access  Private
const likePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    // Check if like exists
    const likeExists = await Like.findOne({ post: post._id, user: req.user.id });
    if (likeExists) {
      return res.status(400).json({
        success: false,
        message: 'Post already liked by this user',
      });
    }

    // Create like
    await Like.create({ post: post._id, user: req.user.id });

    // Update post likes counter
    post.likes = await Like.countDocuments({ post: post._id });
    await post.save();

    res.status(200).json({
      success: true,
      message: 'Post liked successfully',
      data: { likes: post.likes },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Unlike a post
// @route   DELETE /api/posts/:id/like
// @access  Private
const unlikePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    // Find and delete like
    const like = await Like.findOne({ post: post._id, user: req.user.id });
    if (!like) {
      return res.status(400).json({
        success: false,
        message: 'Post not liked yet',
      });
    }

    await like.deleteOne();

    // Update post likes counter
    post.likes = await Like.countDocuments({ post: post._id });
    await post.save();

    res.status(200).json({
      success: true,
      message: 'Post unliked successfully',
      data: { likes: post.likes },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get check if liked and total likes
// @route   GET /api/posts/:id/likes
// @access  Public (Optionally authenticated to check user like status)
const getPostLikes = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    let hasLiked = false;
    if (req.user) {
      const like = await Like.findOne({ post: post._id, user: req.user.id });
      if (like) hasLiked = true;
    }

    const likesCount = await Like.countDocuments({ post: post._id });

    res.status(200).json({
      success: true,
      data: {
        likes: likesCount,
        hasLiked,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPosts,
  getPostBySlug,
  createPost,
  updatePost,
  deletePost,
  publishPost,
  incrementViews,
  likePost,
  unlikePost,
  getPostLikes,
};
