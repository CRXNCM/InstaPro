import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../../context/UserContext';
import { usePosts } from '../../context/PostContext';
import { API_PATHS } from '../../utils/apiPaths';
import axiosInstance from '../../utils/axioInstance';

import moment from 'moment';

const PostCard = ({ post, onPostUpdate, onPostDelete }) => {
  const navigate = useNavigate();
  const { user: currentUser } = useContext(UserContext);
  const { likePost, unlikePost, addComment, removeComment } = usePosts();
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [postUser, setPostUser] = useState(null);
  const [userLoading, setUserLoading] = useState(false);

  // Check if current user has liked/saved this post
  useEffect(() => {
    if (post.likes && currentUser) {
      setIsLiked(post.likes.some(like => like._id === currentUser._id || like === currentUser._id));
    }
    if (post.savedBy && currentUser) {
      setIsSaved(post.savedBy.some(save => save._id === currentUser._id || save === currentUser._id));
    }
  }, [post, currentUser]);

  // Fetch post user data if not fully populated
  const fetchPostUserData = useCallback(async () => {
    if (post.user && typeof post.user === 'object' && post.user.profileImageUrl) {
      // User data is already populated
      setPostUser(post.user);
      return;
    }

    if (typeof post.user === 'string') {
      // User is just an ID, fetch full user data
      setUserLoading(true);
      try {
        const response = await axiosInstance.get(`${API_PATHS.USERS.GET_USER_BY_ID}/${post.user}`);
        if (response.data.success && response.data.user) {
          setPostUser(response.data.user);
        }
      } catch (error) {
        console.error('Error fetching post user data:', error);
        // Fallback to basic user data from post
        setPostUser({
          _id: post.user,
          fullname: 'Unknown User',
          username: 'unknown',
          profileImageUrl: null
        });
      } finally {
        setUserLoading(false);
      }
    } else if (post.user && !post.user.profileImageUrl) {
      // User object exists but missing profileImageUrl, fetch full data
      setUserLoading(true);
      try {
        const userId = post.user._id || post.user;
        const response = await axiosInstance.get(`${API_PATHS.USERS.GET_USER_BY_ID}/${userId}`);
        if (response.data.success && response.data.user) {
          setPostUser(response.data.user);
        }
      } catch (error) {
        console.error('Error fetching post user data:', error);
        setPostUser(post.user);
      } finally {
        setUserLoading(false);
      }
    } else {
      setPostUser(post.user);
    }
  }, [post.user]);

  useEffect(() => {
    fetchPostUserData();
  }, [fetchPostUserData]);

  const handleLike = async () => {
    if (!currentUser) return;
    
    try {
      if (isLiked) {
        await unlikePost(post._id);
      } else {
        await likePost(post._id);
      }
      setIsLiked(!isLiked);
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleSave = async () => {
    if (!currentUser) return;
    
    try {
      const response = await axiosInstance.post(`${API_PATHS.POSTS.SAVE}/${post._id}`, {
        method: isSaved ? 'DELETE' : 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setIsSaved(!isSaved);
      }
    } catch (error) {
      console.error('Error toggling save:', error);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !currentUser) return;

    setIsSubmitting(true);
    try {
      await addComment(post._id, commentText.trim());
      setCommentText('');
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const response = await axiosInstance.delete(`${API_PATHS.POSTS.COMMENT}/${post._id}/${commentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Update the post locally
        if (onPostUpdate) {
          onPostUpdate(post._id, {
            ...post,
            comments: post.comments.filter(comment => comment._id !== commentId),
            commentCount: post.commentCount - 1
          });
        }
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  const handleDeletePost = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      const response = await axiosInstance.delete(`${API_PATHS.POSTS.DELETE}/${post._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        if (onPostDelete) {
          onPostDelete(post._id);
        }
      }
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  const navigateToUserProfile = () => {
    navigate(`/profile/${post.user._id || post.user}`);
  };

  const navigateToPost = () => {
    navigate(`/post/${post._id}`);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6 overflow-hidden">
      {/* Post Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-3">
          <div 
            className="w-10 h-10 rounded-full overflow-hidden cursor-pointer"
            onClick={navigateToUserProfile}
          >
            {postUser?.profileImageUrl ? (
              <img
                src={`http://localhost:5000${postUser.profileImageUrl}`}
                alt={postUser.fullname || 'User'}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                  if (e.target.nextSibling) {
                    e.target.nextSibling.style.display = 'flex';
                  }
                }}
              />
            ) : null}
            <div 
              className={`w-full h-full rounded-full flex items-center justify-center text-white text-sm font-bold ${!postUser?.profileImageUrl ? 'flex' : 'hidden'}`}
              style={{
                backgroundColor: `hsl(${(postUser?.username?.length || postUser?.fullname?.length || 0) * 30 % 360}, 70%, 50%)`
              }}
            >
              {(postUser?.fullname?.charAt(0) || postUser?.username?.charAt(0) || 'U').toUpperCase()}
            </div>
          </div>
          <div>
            <div 
              className="font-semibold text-sm cursor-pointer hover:underline"
              onClick={navigateToUserProfile}
            >
              {post.user?.fullname || 'Unknown User'}
            </div>
            <div className="text-xs text-gray-500">
              {post.location && (
                <span className="mr-2">{post.location}</span>
              )}
              {post.createdAt && (
                <span>{moment(post.createdAt).fromNow()}</span>
              )}
            </div>
          </div>
        </div>
        
        {/* Post Options */}
        {currentUser && (post.user?._id === currentUser._id || post.user === currentUser._id) && (
          <div className="relative">
            <button
              onClick={() => setShowOptions(!showOptions)}
              className="text-gray-500 hover:text-gray-700 p-1"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
            
            {showOptions && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                <button
                  onClick={() => {
                    setShowOptions(false);
                    // Navigate to edit page or open edit modal
                  }}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Edit Post
                </button>
                <button
                  onClick={() => {
                    setShowOptions(false);
                    handleDeletePost();
                  }}
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                >
                  Delete Post
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Post Image */}
      <div className="relative cursor-pointer" onClick={navigateToPost}>
        {post.images && post.images.length > 0 ? (
          <img
            src={`http://localhost:5000${post.images[0].url}`}
            alt={post.images[0].alt || 'Post image'}
            className="w-full h-auto object-cover"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://via.placeholder.com/600x400?text=Image+Not+Found';
            }}
          />
        ) : (
          <div className="w-full h-64 bg-gray-200 flex items-center justify-center">
            <span className="text-gray-500">No image</span>
          </div>
        )}
        
        {/* Multiple images indicator */}
        {post.images && post.images.length > 1 && (
          <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
            {post.images.length} photos
          </div>
        )}
      </div>

      {/* Post Actions */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleLike}
              className={`flex items-center space-x-1 ${isLiked ? 'text-red-500' : 'text-gray-500'} hover:text-red-500 transition-colors`}
            >
              <svg className={`w-6 h-6 ${isLiked ? 'fill-current' : 'stroke-current'}`} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span className="text-sm font-medium">{post.likes?.length || 0}</span>
            </button>

            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center space-x-1 text-gray-500 hover:text-gray-700 transition-colors"
            >
              <svg className="w-6 h-6 stroke-current" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span className="text-sm font-medium">{post.comments?.length || 0}</span>
            </button>

            <button className="flex items-center space-x-1 text-gray-500 hover:text-gray-700 transition-colors">
              <svg className="w-6 h-6 stroke-current" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
              </svg>
            </button>
          </div>

          <button
            onClick={handleSave}
            className={`${isSaved ? 'text-yellow-500' : 'text-gray-500'} hover:text-yellow-500 transition-colors`}
          >
            <svg className={`w-6 h-6 ${isSaved ? 'fill-current' : 'stroke-current'}`} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
          </button>
        </div>

        {/* Post Caption */}
        {post.caption && (
          <div className="mb-3">
            <span className="font-semibold text-sm mr-2">
              {postUser?.fullname || 'Unknown User'}
            </span>
            <span className="text-sm text-gray-800">{post.caption}</span>
          </div>
        )}

        {/* Hashtags */}
        {post.hashtags && post.hashtags.length > 0 && (
          <div className="mb-3">
            {post.hashtags.map((hashtag, index) => (
              <span
                key={index}
                className="text-blue-600 text-sm mr-2 cursor-pointer hover:underline"
              >
                {hashtag}
              </span>
            ))}
          </div>
        )}

        {/* View all comments */}
        {post.comments && post.comments.length > 0 && (
          <button
            onClick={() => setShowComments(!showComments)}
            className="text-sm text-gray-500 hover:text-gray-700 mb-3"
          >
            View all {post.comments.length} comments
          </button>
        )}

        {/* Comments Section */}
        {showComments && post.comments && post.comments.length > 0 && (
          <div className="border-t border-gray-100 pt-3 mb-3">
            {post.comments.slice(0, 3).map((comment) => (
              <div key={comment._id} className="flex items-start space-x-2 mb-2">
                <div className="flex items-center space-x-2">
                  {comment.user?.profileImageUrl ? (
                    <img
                      src={`http://localhost:5000${comment.user.profileImageUrl}`}
                      alt={comment.user.fullname || 'User'}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <div 
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{
                        backgroundColor: `hsl(${(comment.user?.username?.length || comment.user?.fullname?.length || 0) * 30 % 360}, 70%, 50%)`
                      }}
                    >
                      {(comment.user?.fullname?.charAt(0) || comment.user?.username?.charAt(0) || 'U').toUpperCase()}
                    </div>
                  )}
                  <span className="font-semibold text-sm">
                    {comment.user?.fullname || 'Unknown User'}
                  </span>
                </div>
                <span className="text-sm text-gray-800 flex-1">{comment.text}</span>
                {(currentUser && (comment.user?._id === currentUser._id || comment.user === currentUser._id)) && (
                  <button
                    onClick={() => handleDeleteComment(comment._id)}
                    className="text-xs text-red-500 hover:text-red-700"
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Add Comment Form */}
        <form onSubmit={handleComment} className="flex items-center space-x-2">
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 text-sm border-none outline-none resize-none"
            disabled={isSubmitting}
          />
          <button
            type="submit"
            disabled={!commentText.trim() || isSubmitting}
            className={`text-sm font-semibold ${
              commentText.trim() && !isSubmitting
                ? 'text-blue-500 hover:text-blue-700'
                : 'text-gray-300'
            } transition-colors`}
          >
            {isSubmitting ? 'Posting...' : 'Post'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PostCard;