// backend/controllers/userController.js
const User = require('../models/User');

// Search users by username or fullname
exports.searchUsers = async (req, res) => {
    try {
        const { q } = req.query; // search query
        
        if (!q || q.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Search query is required'
            });
        }

        // Create regex for case-insensitive search
        const searchRegex = new RegExp(q.trim(), 'i');
        
        // Search by username or fullname
        const users = await User.find({
            $or: [
                { username: searchRegex },
                { fullname: searchRegex }
            ],
            _id: { $ne: req.user._id } // Exclude current user
        })
        .select('-password') // Exclude password
        .limit(20); // Limit results

        res.status(200).json({
            success: true,
            users,
            count: users.length
        });

    } catch (error) {
        console.error('Search users error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during search',
            error: error.message
        });
    }
};

// Get user by ID
exports.getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error('Get user by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Follow user
exports.followUser = async (req, res) => {
    try {
        const { userId } = req.body;
        const currentUserId = req.user._id;

        if (currentUserId.toString() === userId) {
            return res.status(400).json({
                success: false,
                message: 'You cannot follow yourself'
            });
        }

        const userToFollow = await User.findById(userId);
        if (!userToFollow) {
            return res.status(404).json({
                success: false,
                message: 'User to follow not found'
            });
        }

        const currentUser = await User.findById(currentUserId);

        // Check if already following
        if (currentUser.following.includes(userId)) {
            return res.status(400).json({
                success: false,
                message: 'Already following this user'
            });
        }

        // Add to following list
        currentUser.following.push(userId);
        await currentUser.save();

        // Add to followers list
        userToFollow.followers.push(currentUserId);
        await userToFollow.save();

        res.status(200).json({
            success: true,
            message: 'User followed successfully'
        });

    } catch (error) {
        console.error('Follow user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Unfollow user
exports.unfollowUser = async (req, res) => {
    try {
        const { userId } = req.body;
        const currentUserId = req.user._id;

        if (currentUserId.toString() === userId) {
            return res.status(400).json({
                success: false,
                message: 'You cannot unfollow yourself'
            });
        }

        const userToUnfollow = await User.findById(userId);
        if (!userToUnfollow) {
            return res.status(404).json({
                success: false,
                message: 'User to unfollow not found'
            });
        }

        const currentUser = await User.findById(currentUserId);

        // Check if not following
        if (!currentUser.following.includes(userId)) {
            return res.status(400).json({
                success: false,
                message: 'Not following this user'
            });
        }

        // Remove from following list
        currentUser.following = currentUser.following.filter(id => id.toString() !== userId);
        await currentUser.save();

        // Remove from followers list
        userToUnfollow.followers = userToUnfollow.followers.filter(id => id.toString() !== currentUserId.toString());
        await userToUnfollow.save();

        res.status(200).json({
            success: true,
            message: 'User unfollowed successfully'
        });

    } catch (error) {
        console.error('Unfollow user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};
