const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Like = require('../models/Like');

// @desc    Get admin statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalPosts = await Post.countDocuments();
    const publishedPosts = await Post.countDocuments({ status: 'PUBLISHED' });
    const draftPosts = await Post.countDocuments({ status: 'DRAFT' });
    const totalComments = await Comment.countDocuments();

    // Aggregate views
    const viewStats = await Post.aggregate([
      { $group: { _id: null, totalViews: { $sum: '$views' } } },
    ]);
    const totalViews = viewStats.length > 0 ? viewStats[0].totalViews : 0;

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalPosts,
        publishedPosts,
        draftPosts,
        totalComments,
        totalViews,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (with search and pagination)
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res, next) => {
  try {
    const search = req.query.search || '';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { name: searchRegex },
        { username: searchRegex },
        { email: searchRegex },
      ];
    }

    const totalUsers = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: {
        users,
        totalUsers,
        currentPage: page,
        totalPages: Math.ceil(totalUsers / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user and clean up their data
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    const userId = req.params.id;

    // Prevent deleting own account
    if (userId === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own admin account',
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Clean up user's data: Posts, Comments, Likes
    await Post.deleteMany({ author: userId });
    await Comment.deleteMany({ author: userId });
    await Like.deleteMany({ user: userId });

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User and all associated data deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all blog posts (admin view)
// @route   GET /api/admin/posts
// @access  Private/Admin
const getAdminPosts = async (req, res, next) => {
  try {
    const search = req.query.search || '';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { title: searchRegex },
        { category: searchRegex },
      ];
    }

    const totalPosts = await Post.countDocuments(query);
    const posts = await Post.find(query)
      .populate('author', 'name username email')
      .sort({ createdAt: -1 })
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

// @desc    Delete any blog post (admin view)
// @route   DELETE /api/admin/posts/:id
// @access  Private/Admin
const deleteAdminPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    await post.deleteOne();

    // Clean up likes and comments
    await Like.deleteMany({ post: post._id });
    await Comment.deleteMany({ post: post._id });

    res.status(200).json({
      success: true,
      message: 'Post and associated comments/likes deleted successfully by admin',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all comments (admin moderation view)
// @route   GET /api/admin/comments
// @access  Private/Admin
const getAdminComments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 15;
    const skip = (page - 1) * limit;

    const totalComments = await Comment.countDocuments();
    const comments = await Comment.find()
      .populate('author', 'name username email avatar')
      .populate('post', 'title slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: {
        comments,
        totalComments,
        currentPage: page,
        totalPages: Math.ceil(totalComments / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete any comment
// @route   DELETE /api/admin/comments/:id
// @access  Private/Admin
const deleteAdminComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    // Delete comment and replies
    await Comment.deleteMany({
      $or: [{ _id: comment._id }, { parentId: comment._id }],
    });

    res.status(200).json({
      success: true,
      message: 'Comment deleted successfully by admin',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStats,
  getUsers,
  deleteUser,
  getAdminPosts,
  deleteAdminPost,
  getAdminComments,
  deleteAdminComment,
};
