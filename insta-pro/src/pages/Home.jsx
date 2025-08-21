import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layouts/DashboardLayout';
import PostCard from '../components/posts/PostCard';
import PostUploader from '../components/posts/PostUploader';
import { useUser } from '../context/UserContext';
import { usePosts } from '../context/PostContext';

const Home = () => {
  const { user: currentUser } = useUser();
  const { 
    posts, 
    loading, 
    error, 
    hasMore, 
    currentPage,
    fetchPosts, 
    loadMorePosts, 
    clearError 
  } = usePosts();
  const [showPostUploader, setShowPostUploader] = useState(false);

  // Load more posts
  const handleLoadMore = () => {
    if (hasMore) {
      loadMorePosts();
    }
  };

  // Handle post creation
  const handlePostCreated = (newPost) => {
    setShowPostUploader(false);
    // Post is automatically added to context by PostContext
    console.log('Post created successfully:', newPost);
  };

  // Handle post updates (likes, comments, etc.)
  const handlePostUpdate = (postId, updatedPost) => {
    // Post updates are handled automatically by PostContext
    console.log('Post updated:', updatedPost);
  };

  // Handle post deletion
  const handlePostDelete = (postId) => {
    // Post deletion is handled automatically by PostContext
    console.log('Post deleted:', postId);
  };

  // Initial fetch
  useEffect(() => {
    fetchPosts(1, false);
  }, []);

  // Infinite scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + document.documentElement.scrollTop >= 
          document.documentElement.offsetHeight - 1000) {
        handleLoadMore();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPage, hasMore]);

  const openPostUploader = () => {
    setShowPostUploader(true);
  };

  const closePostUploader = () => {
    setShowPostUploader(false);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto p-4">
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 animate-pulse">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-300 rounded w-1/3 mb-2"></div>
                    <div className="h-3 bg-gray-300 rounded w-1/4"></div>
                  </div>
                </div>
                <div className="h-64 bg-gray-300 rounded mb-4"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        {/* Stories Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Stories</h3>
            <button className="text-blue-500 hover:text-blue-600 text-sm font-medium">
              See All
            </button>
          </div>
          <div className="flex space-x-4 overflow-x-auto">
            {/* Add Story Button */}
            <div className="flex-shrink-0 text-center">
              <div 
                className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 p-0.5 cursor-pointer hover:from-blue-600 hover:to-purple-600 transition-all duration-300"
                onClick={openPostUploader}
              >
                <div className="bg-white p-0.5 rounded-full h-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
              </div>
              <span className="text-xs text-gray-600 mt-1 block">Add Story</span>
            </div>
            
            {/* Sample Stories */}
            {[1, 2, 3, 4, 5].map((story) => (
              <div key={story} className="flex-shrink-0 text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 p-0.5">
                  <div className="bg-white p-0.5 rounded-full">
                    <div className="w-full h-full rounded-full bg-gradient-to-br from-purple-400 to-pink-400"></div>
                  </div>
                </div>
                <span className="text-xs text-gray-600 mt-1 block">Story {story}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Create Post Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full overflow-hidden">
              <img
                src={currentUser?.profileImageUrl || 'https://via.placeholder.com/40x40'}
                alt={currentUser?.fullname || 'User'}
                className="w-full h-full object-cover"
              />
            </div>
            <div 
              className="flex-1 bg-gray-50 rounded-full px-4 py-2 text-sm text-gray-500 cursor-pointer hover:bg-gray-100 transition-colors"
              onClick={openPostUploader}
            >
              What's on your mind?
            </div>
            <button 
              className="text-blue-500 hover:text-blue-600 transition-colors"
              onClick={openPostUploader}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          </div>
        )}

        {/* Posts Feed */}
        <div className="space-y-6">
          {posts.length > 0 ? (
            posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onPostUpdate={handlePostUpdate}
                onPostDelete={handlePostDelete}
              />
            ))
          ) : !loading && !error ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto mb-4 text-gray-300">
                <svg fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
              <p className="text-gray-500 mb-4">Be the first to share something amazing!</p>
              <button
                onClick={openPostUploader}
                className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Create Your First Post
              </button>
            </div>
          ) : null}
        </div>

        {/* Load More Indicator */}
        {loading && posts.length > 0 && (
          <div className="text-center py-6">
            <div className="inline-flex items-center px-4 py-2 text-sm text-gray-500">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Loading more posts...
            </div>
          </div>
        )}

        {/* End of Feed */}
        {!hasMore && posts.length > 0 && (
          <div className="text-center py-6">
            <div className="text-gray-500 text-sm">
              You've reached the end of your feed
            </div>
          </div>
        )}

        {/* Post Uploader Modal */}
        {showPostUploader && (
          <PostUploader
            onPostCreated={handlePostCreated}
            onClose={closePostUploader}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default Home;
