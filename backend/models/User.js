const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: false,
    },
    fullname: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: [/\S+@\S+\.\S+/, 'Please enter a valid email address']
    },
    password: {
        type: String,
        required: true,
        minlength: 6,
    },
    profileImageUrl: {
        type: String,
        default: null,
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    lastLogin: {
        type: Date,
        default: null,
    },

    isActive: {
        type: Boolean,
        default: true
    },
    bio: {
        type: String,
        default: '',
        maxlength: 500
    },
    location: {
        type: String,
        default: '',
    },
    intrests: {
        type: String,
        default: '',
    },
    website: {
        type: String,
        default: '',
    },
    joinedDate: {
        type: Date,
        default: Date.now,
    },
    isPrivate: {
        type: Boolean,
        default: false,
    },
    followers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    following: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    posts: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post'
    }],
    savedPosts: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post'
    }],
    postCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Get user profile (without sensitive data)
userSchema.methods.getPublicProfile = function () {
    const userObject = this.toObject();
    delete userObject.password;
    return userObject;
};
                                                                                                                        
// Update last login
userSchema.methods.updateLastLogin = function () {
    this.lastLogin = new Date();
    return this.save();
};

// Add post to user's posts
userSchema.methods.addPost = function (postId) {
    if (!this.posts.includes(postId)) {
        this.posts.push(postId);
        this.postCount = this.posts.length;
        return this.save();
    }
    return Promise.resolve(this);
};

// Remove post from user's posts
userSchema.methods.removePost = function (postId) {
    this.posts = this.posts.filter(id => !id.equals(postId));
    this.postCount = this.posts.length;
    return this.save();
};

// Save post to user's saved posts
userSchema.methods.savePost = function (postId) {
    if (!this.savedPosts.includes(postId)) {
        this.savedPosts.push(postId);
        return this.save();
    }
    return Promise.resolve(this);
};

// Remove post from user's saved posts
userSchema.methods.unsavePost = function (postId) {
    this.savedPosts = this.savedPosts.filter(id => !id.equals(postId));
    return this.save();
};

const User = mongoose.model('User', userSchema);

module.exports = User;
