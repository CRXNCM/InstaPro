const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { uploadImages } = require('../controllers/uploadController');

// Image upload endpoint
router.post('/images', protect, uploadImages);

module.exports = router;
