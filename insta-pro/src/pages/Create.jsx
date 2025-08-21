import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/layouts/DashboardLayout';
import PostUploader from '../components/posts/PostUploader';
import { useUser } from '../context/UserContext';

const Create = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useUser();
  const [showPostUploader, setShowPostUploader] = useState(false);
  const [recentPosts, setRecentPosts] = useState([]);

  const handlePostCreated = (newPost) => {
    // Add the new post to the recent posts list
    setRecentPosts(prev => [newPost, ...prev]);
    
    // Show success message or redirect
    console.log('Post created successfully:', newPost);
  };

  const handleClosePostUploader = () => {
    setShowPostUploader(false);
  };

  const openPostUploader = () => {
    setShowPostUploader(true);
  };

  // If user is not authenticated, redirect to login
  if (!currentUser) {
    navigate('/login');
    return null;
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Post</h1>
          <p className="text-gray-600">Share your moments with the world</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div 
            className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg p-6 text-white cursor-pointer hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
            onClick={openPostUploader}
          >
            <div className="text-center">
              <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <h3 className="text-xl font-semibold mb-2">Create Post</h3>
              <p className="text-blue-100">Share photos and stories</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-teal-600 rounded-lg p-6 text-white cursor-pointer hover:from-green-600 hover:to-teal-700 transition-all duration-300 transform hover:scale-105">
            <div className="text-center">
              <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <h3 className="text-xl font-semibold mb-2">Create Story</h3>
              <p className="text-green-100">24-hour photo stories</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-pink-500 to-red-600 rounded-lg p-6 text-white cursor-pointer hover:from-pink-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105">
            <div className="text-center">
              <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-xl font-semibold mb-2">Create Reel</h3>
              <p className="text-pink-100">Short video content</p>
            </div>
          </div>
        </div>

        {/* Create Post Button */}
        <div className="text-center mb-8">
          <button
            onClick={openPostUploader}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-8 rounded-full text-lg transition-colors duration-300 transform hover:scale-105"
          >
            <svg className="w-6 h-6 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Start Creating
          </button>
        </div>

        {/* Tips Section */}
        <div className="bg-gray-50 rounded-lg p-6 mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">💡 Tips for Great Posts</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <h4 className="font-medium text-gray-900">High-Quality Images</h4>
                <p className="text-sm text-gray-600">Use clear, well-lit photos for better engagement</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <h4 className="font-medium text-gray-900">Engaging Captions</h4>
                <p className="text-sm text-gray-600">Write captions that encourage interaction</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <h4 className="font-medium text-gray-900">Use Hashtags</h4>
                <p className="text-sm text-gray-600">Add relevant hashtags to increase discoverability</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <h4 className="font-medium text-gray-900">Post Consistently</h4>
                <p className="text-sm text-gray-600">Regular posting helps build your audience</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Posts Preview */}
        {recentPosts.length > 0 && (
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Your Recent Posts</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentPosts.slice(0, 6).map((post, index) => (
                <div key={post._id || index} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  {post.images && post.images.length > 0 && (
                    <img
                      src={post.images[0].url}
                      alt={post.images[0].alt || 'Post image'}
                      className="w-full h-32 object-cover"
                    />
                  )}
                  <div className="p-3">
                    <p className="text-sm text-gray-800 line-clamp-2">
                      {post.caption || 'No caption'}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Your Posting Stats</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {currentUser.postCount || 0}
              </div>
              <div className="text-sm text-gray-600">Total Posts</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {currentUser.followers?.length || 0}
              </div>
              <div className="text-sm text-gray-600">Followers</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {currentUser.following?.length || 0}
              </div>
              <div className="text-sm text-gray-600">Following</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {currentUser.savedPosts?.length || 0}
              </div>
              <div className="text-sm text-gray-600">Saved Posts</div>
            </div>
          </div>
        </div>

        {/* Post Uploader Modal */}
        {showPostUploader && (
          <PostUploader
            onPostCreated={handlePostCreated}
            onClose={handleClosePostUploader}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default Create;