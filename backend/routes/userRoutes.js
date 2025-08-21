// backend/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const { searchUsers, getUserById, followUser, unfollowUser } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// Search users
router.get('/search', protect, searchUsers);

// Get user by ID
router.get('/:id', protect, getUserById);

// Follow/Unfollow users
router.post('/follow', protect, followUser);
router.post('/unfollow', protect, unfollowUser);

module.exports = router;
