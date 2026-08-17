const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/postController');
const { getPostComments, createComment } = require('../controllers/commentController');
const { protect, optionalProtect } = require('../middleware/auth');

router.route('/')
  .get(optionalProtect, getPosts)
  .post(protect, createPost);

router.route('/:slug')
  .get(optionalProtect, getPostBySlug);

router.route('/:id')
  .put(protect, updatePost)
  .delete(protect, deletePost);

router.route('/:id/publish')
  .post(protect, publishPost);

router.route('/:id/view')
  .post(incrementViews);

router.route('/:id/like')
  .post(protect, likePost)
  .delete(protect, unlikePost);

router.route('/:id/likes')
  .get(optionalProtect, getPostLikes);

router.route('/:postId/comments')
  .get(getPostComments)
  .post(protect, createComment);

module.exports = router;

