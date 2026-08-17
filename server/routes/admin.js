const express = require('express');
const router = express.Router();
const {
  getStats,
  getUsers,
  deleteUser,
  getAdminPosts,
  deleteAdminPost,
  getAdminComments,
  deleteAdminComment,
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const admin = require('../middleware/admin');

// Enforce authentication and admin privileges for all admin routes
router.use(protect);
router.use(admin);

router.get('/stats', getStats);

router.route('/users')
  .get(getUsers);

router.route('/users/:id')
  .delete(deleteUser);

router.route('/posts')
  .get(getAdminPosts);

router.route('/posts/:id')
  .delete(deleteAdminPost);

router.route('/comments')
  .get(getAdminComments);

router.route('/comments/:id')
  .delete(deleteAdminComment);

module.exports = router;
