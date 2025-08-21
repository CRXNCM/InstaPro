const Post = require('../models/Post');
const User = require('../models/User');

// @desc    Create a new post
// @route   POST /api/v1/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    const { images, caption, location, category, aspectRatio, isPrivate } = req.body;
    
    if (!images || images.length === 0) {
      return res.status(400).json({ message: 'At least one image is required' });
    }

    const post = new Post({
      user: req.user.id,
      images,
      caption,
      location,
      category: category || 'photo',
      aspectRatio: aspectRatio || '1:1',
      isPrivate: isPrivate || false
    });

    const savedPost = await post.save();
    
    // Add post to user's posts array
    await User.findByIdAndUpdate(req.user.id, {
      $push: { posts: savedPost._id },
      $inc: { postCount: 1 }
    });

    // Populate user info for response
    await savedPost.populate('user', 'username fullname profileImageUrl');

    res.status(201).json({
      success: true,
      data: savedPost
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ message: 'Error creating post' });
  }
};

// @desc    Get all posts (with pagination)
// @route   GET /api/v1/posts
// @access  Private
const getPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const filters = { isDeleted: false, isArchived: false };

    const posts = await Post.getPostsWithPagination(page, limit, filters);
    const total = await Post.countDocuments(filters);

    res.json({
      success: true,
      data: posts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPosts: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ message: 'Error fetching posts' });
  }
};

// @desc    Get user's feed posts (posts from followed users)
// @route   GET /api/v1/posts/feed
// @access  Private
const getFeedPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    const user = await User.findById(req.user.id).populate('following');
    const followingIds = user.following.map(followed => followed._id);
    followingIds.push(req.user.id); // Include user's own posts

    const filters = {
      user: { $in: followingIds },
      isDeleted: false,
      isArchived: false,
      isPrivate: false
    };

    const posts = await Post.getPostsWithPagination(page, limit, filters);
    const total = await Post.countDocuments(filters);

    res.json({
      success: true,
      data: posts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPosts: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get feed posts error:', error);
    res.status(500).json({ message: 'Error fetching feed posts' });
  }
};

// @desc    Get trending posts (most liked in last 7 days)
// @route   GET /api/v1/posts/trending
// @access  Private
const getTrendingPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    const posts = await Post.find({
      createdAt: { $gte: sevenDaysAgo },
      isDeleted: false,
      isArchived: false,
      isPrivate: false
    })
    .populate('user', 'username fullname profileImageUrl')
    .sort({ 'likes.length': -1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

    const total = await Post.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
      isDeleted: false,
      isArchived: false,
      isPrivate: false
    });

    res.json({
      success: true,
      data: posts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPosts: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get trending posts error:', error);
    res.status(500).json({ message: 'Error fetching trending posts' });
  }
};

// @desc    Get post by ID
// @route   GET /api/v1/posts/:id
// @access  Private
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('user', 'username fullname profileImageUrl')
      .populate('comments.user', 'username fullname profileImageUrl')
      .populate('mentions', 'username fullname profileImageUrl');

    if (!post || post.isDeleted) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if post is private and user is not the owner
    if (post.isPrivate && post.user._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Increment view count
    await post.incrementView();

    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    console.error('Get post by ID error:', error);
    res.status(500).json({ message: 'Error fetching post' });
  }
};

// @desc    Update post
// @route   PUT /api/v1/posts/:id
// @access  Private
const updatePost = async (req, res) => {
  try {
    const { caption, location, isPrivate } = req.body;
    
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user owns the post
    if (post.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this post' });
    }

    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      { caption, location, isPrivate },
      { new: true, runValidators: true }
    ).populate('user', 'username fullname profileImageUrl');

    res.json({
      success: true,
      data: updatedPost
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({ message: 'Error updating post' });
  }
};

// @desc    Delete post
// @route   DELETE /api/v1/posts/:id
// @access  Private
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user owns the post
    if (post.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    // Soft delete - mark as deleted instead of removing
    await Post.findByIdAndUpdate(req.params.id, { isDeleted: true });
    
    // Remove post from user's posts array
    await User.findByIdAndUpdate(req.user.id, {
      $pull: { posts: req.params.id },
      $inc: { postCount: -1 }
    });

    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ message: 'Error deleting post' });
  }
};

// @desc    Like a post
// @route   POST /api/v1/posts/:id/like
// @access  Private
const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post || post.isDeleted) {
      return res.status(404).json({ message: 'Post not found' });
    }

    await post.addLike(req.user.id);

    res.json({
      success: true,
      message: 'Post liked successfully',
      likeCount: post.likes.length
    });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ message: 'Error liking post' });
  }
};

// @desc    Unlike a post
// @route   DELETE /api/v1/posts/:id/like
// @access  Private
const unlikePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post || post.isDeleted) {
      return res.status(404).json({ message: 'Post not found' });
    }

    await post.removeLike(req.user.id);

    res.json({
      success: true,
      message: 'Post unliked successfully',
      likeCount: post.likes.length
    });
  } catch (error) {
    console.error('Unlike post error:', error);
    res.status(500).json({ message: 'Error unliking post' });
  }
};

// @desc    Add comment to post
// @route   POST /api/v1/posts/:id/comment
// @access  Private
const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const post = await Post.findById(req.params.id);
    
    if (!post || post.isDeleted) {
      return res.status(404).json({ message: 'Post not found' });
    }

    await post.addComment(req.user.id, text.trim());

    // Populate the new comment for response
    const updatedPost = await Post.findById(req.params.id)
      .populate('comments.user', 'username fullname profileImageUrl');

    const newComment = updatedPost.comments[updatedPost.comments.length - 1];

    res.json({
      success: true,
      message: 'Comment added successfully',
      data: newComment,
      commentCount: updatedPost.comments.length
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: 'Error adding comment' });
  }
};

// @desc    Remove comment from post
// @route   DELETE /api/v1/posts/:id/comment/:commentId
// @access  Private
const removeComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    
    const post = await Post.findById(req.params.id);
    
    if (!post || post.isDeleted) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = post.comments.id(commentId);
    
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check if user owns the comment or the post
    if (comment.user.toString() !== req.user.id && post.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to remove this comment' });
    }

    await post.removeComment(commentId);

    res.json({
      success: true,
      message: 'Comment removed successfully',
      commentCount: post.comments.length
    });
  } catch (error) {
    console.error('Remove comment error:', error);
    res.status(500).json({ message: 'Error removing comment' });
  }
};

// @desc    Get user's posts
// @route   GET /api/v1/posts/user/:userId
// @access  Private
const getUserPosts = async (req, res) => {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if user is private and current user is not following
    if (user.isPrivate && !user.followers.includes(req.user.id) && userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const filters = {
      user: userId,
      isDeleted: false,
      isArchived: false
    };

    const posts = await Post.getPostsWithPagination(page, limit, filters);
    const total = await Post.countDocuments(filters);

    res.json({
      success: true,
      data: posts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPosts: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get user posts error:', error);
    res.status(500).json({ message: 'Error fetching user posts' });
  }
};

// @desc    Search posts
// @route   GET /api/v1/posts/search
// @access  Private
const searchPosts = async (req, res) => {
  try {
    const { q: query, page = 1, limit = 10 } = req.query;
    
    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const searchFilters = {
      $or: [
        { caption: { $regex: query, $options: 'i' } },
        { hashtags: { $in: [new RegExp(query, 'i')] } },
        { location: { $regex: query, $options: 'i' } }
      ],
      isDeleted: false,
      isArchived: false,
      isPrivate: false
    };

    const posts = await Post.find(searchFilters)
      .populate('user', 'username fullname profileImageUrl')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Post.countDocuments(searchFilters);

    res.json({
      success: true,
      data: posts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalPosts: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Search posts error:', error);
    res.status(500).json({ message: 'Error searching posts' });
  }
};

// @desc    Get posts by hashtag
// @route   GET /api/v1/posts/hashtag/:hashtag
// @access  Private
const getPostsByHashtag = async (req, res) => {
  try {
    const { hashtag } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const filters = {
      hashtags: { $in: [new RegExp(hashtag, 'i')] },
      isDeleted: false,
      isArchived: false,
      isPrivate: false
    };

    const posts = await Post.getPostsWithPagination(page, limit, filters);
    const total = await Post.countDocuments(filters);

    res.json({
      success: true,
      data: posts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPosts: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get posts by hashtag error:', error);
    res.status(500).json({ message: 'Error fetching posts by hashtag' });
  }
};

// @desc    Get posts by location
// @route   GET /api/v1/posts/location/:location
// @access  Private
const getPostsByLocation = async (req, res) => {
  try {
    const { location } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const filters = {
      location: { $regex: location, $options: 'i' },
      isDeleted: false,
      isArchived: false,
      isPrivate: false
    };

    const posts = await Post.getPostsWithPagination(page, limit, filters);
    const total = await Post.countDocuments(filters);

    res.json({
      success: true,
      data: posts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPosts: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get posts by location error:', error);
    res.status(500).json({ message: 'Error fetching posts by location' });
  }
};

// @desc    Save post
// @route   POST /api/v1/posts/:id/save
// @access  Private
const savePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post || post.isDeleted) {
      return res.status(404).json({ message: 'Post not found' });
    }

    await User.findByIdAndUpdate(req.user.id, {
      $addToSet: { savedPosts: req.params.id }
    });

    // Increment save count on post
    await Post.findByIdAndUpdate(req.params.id, {
      $inc: { saveCount: 1 }
    });

    res.json({
      success: true,
      message: 'Post saved successfully'
    });
  } catch (error) {
    console.error('Save post error:', error);
    res.status(500).json({ message: 'Error saving post' });
  }
};

// @desc    Unsave post
// @route   DELETE /api/v1/posts/:id/save
// @access  Private
const unsavePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post || post.isDeleted) {
      return res.status(404).json({ message: 'Post not found' });
    }

    await User.findByIdAndUpdate(req.user.id, {
      $pull: { savedPosts: req.params.id }
    });

    // Decrement save count on post
    await Post.findByIdAndUpdate(req.params.id, {
      $inc: { saveCount: -1 }
    });

    res.json({
      success: true,
      message: 'Post unsaved successfully'
    });
  } catch (error) {
    console.error('Unsave post error:', error);
    res.status(500).json({ message: 'Error unsaving post' });
  }
};

// @desc    Get user's saved posts
// @route   GET /api/v1/posts/user/:userId/saved
// @access  Private
const getSavedPosts = async (req, res) => {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    // Users can only see their own saved posts
    if (userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const user = await User.findById(userId).populate('savedPosts');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const savedPosts = user.savedPosts
      .filter(post => !post.isDeleted && !post.isArchived)
      .slice((page - 1) * limit, page * limit);

    const total = user.savedPosts.filter(post => !post.isDeleted && !post.isArchived).length;

    res.json({
      success: true,
      data: savedPosts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPosts: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get saved posts error:', error);
    res.status(500).json({ message: 'Error fetching saved posts' });
  }
};

module.exports = {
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
};
