const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  text: {
    type: String,
    required: true,
    maxlength: 1000
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  replies: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    text: {
      type: String,
      required: true,
      maxlength: 1000
    },
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

const postSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: {
      type: String,
      default: ''
    }
  }],
  caption: {
    type: String,
    maxlength: 2200,
    default: ''
  },
  location: {
    type: String,
    default: ''
  },
  hashtags: [{
    type: String,
    trim: true
  }],
  mentions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  comments: [commentSchema],
  isPrivate: {
    type: Boolean,
    default: false
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  viewCount: {
    type: Number,
    default: 0
  },
  shareCount: {
    type: Number,
    default: 0
  },
  saveCount: {
    type: Number,
    default: 0
  },
  category: {
    type: String,
    enum: ['photo', 'video', 'story', 'reel', 'carousel'],
    default: 'photo'
  },
  aspectRatio: {
    type: String,
    enum: ['1:1', '4:5', '16:9', '9:16', 'custom'],
    default: '1:1'
  }
}, {
  timestamps: true
});

// Indexes for better query performance
postSchema.index({ user: 1, createdAt: -1 });
postSchema.index({ hashtags: 1 });
postSchema.index({ location: 1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ likes: 1 });

// Virtual for like count
postSchema.virtual('likeCount').get(function() {
  return this.likes.length;
});

// Virtual for comment count
postSchema.virtual('commentCount').get(function() {
  return this.comments.length;
});

// Virtual for image count
postSchema.virtual('imageCount').get(function() {
  return this.images.length;
});

// Ensure virtual fields are serialized
postSchema.set('toJSON', { virtuals: true });
postSchema.set('toObject', { virtuals: true });

// Pre-save middleware to extract hashtags from caption
postSchema.pre('save', function(next) {
  if (this.caption) {
    const hashtagRegex = /#[\w\u0590-\u05ff]+/g;
    this.hashtags = this.caption.match(hashtagRegex) || [];
  }
  next();
});

// Method to add like
postSchema.methods.addLike = function(userId) {
  if (!this.likes.includes(userId)) {
    this.likes.push(userId);
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to remove like
postSchema.methods.removeLike = function(userId) {
  this.likes = this.likes.filter(id => !id.equals(userId));
  return this.save();
};

// Method to add comment
postSchema.methods.addComment = function(userId, text) {
  this.comments.push({
    user: userId,
    text: text
  });
  return this.save();
};

// Method to remove comment
postSchema.methods.removeComment = function(commentId) {
  this.comments = this.comments.filter(comment => !comment._id.equals(commentId));
  return this.save();
};

// Method to increment view count
postSchema.methods.incrementView = function() {
  this.viewCount += 1;
  return this.save();
};

// Static method to get posts with pagination
postSchema.statics.getPostsWithPagination = function(page = 1, limit = 10, filters = {}) {
  const skip = (page - 1) * limit;
  
  return this.find(filters)
    .populate('user', 'username fullname profileImageUrl')
    .populate('comments.user', 'username fullname profileImageUrl')
    .populate('mentions', 'username fullname profileImageUrl')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
};

const Post = mongoose.model('Post', postSchema);

module.exports = Post;
