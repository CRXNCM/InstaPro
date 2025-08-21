const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  likePost,
  unlikePost,
  addComment,
  removeComment,
  getUserPosts,
  getFeedPosts,
  searchPosts,
  savePost,
  unsavePost,
  getSavedPosts,
  getTrendingPosts,
  getPostsByHashtag,
  getPostsByLocation
} = require('../controllers/postController');

// Post CRUD operations
router.post('/', protect, createPost);
router.get('/', protect, getPosts);
router.get('/feed', protect, getFeedPosts);
router.get('/trending', protect, getTrendingPosts);
router.get('/search', protect, searchPosts);
router.get('/hashtag/:hashtag', protect, getPostsByHashtag);
router.get('/location/:location', protect, getPostsByLocation);

// Individual post operations
router.get('/:id', protect, getPostById);
router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);

// User-specific posts
router.get('/user/:userId', protect, getUserPosts);
router.get('/user/:userId/saved', protect, getSavedPosts);

// Post interactions
router.post('/:id/like', protect, likePost);
router.delete('/:id/like', protect, unlikePost);
router.post('/:id/comment', protect, addComment);
router.delete('/:id/comment/:commentId', protect, removeComment);

// Save/unsave posts
router.post('/:id/save', protect, savePost);
router.delete('/:id/save', protect, unsavePost);

module.exports = router;
