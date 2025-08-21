import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useUser } from './UserContext';

// Action types
const POST_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_POSTS: 'SET_POSTS',
  ADD_POST: 'ADD_POST',
  UPDATE_POST: 'UPDATE_POST',
  DELETE_POST: 'DELETE_POST',
  APPEND_POSTS: 'APPEND_POSTS',
  SET_HAS_MORE: 'SET_HAS_MORE',
  SET_CURRENT_PAGE: 'SET_CURRENT_PAGE',
  RESET_STATE: 'RESET_STATE',
  LIKE_POST: 'LIKE_POST',
  UNLIKE_POST: 'UNLIKE_POST',
  ADD_COMMENT: 'ADD_COMMENT',
  REMOVE_COMMENT: 'REMOVE_COMMENT'
};

// Initial state
const initialState = {
  posts: [],
  loading: false,
  error: null,
  currentPage: 1,
  hasMore: true,
  isLoadingMore: false,
  totalPosts: 0
};

// Reducer function
const postReducer = (state, action) => {
  switch (action.type) {
    case POST_ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };
    
    case POST_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false
      };
    
    case POST_ACTIONS.SET_POSTS:
      return {
        ...state,
        posts: action.payload.posts,
        totalPosts: action.payload.totalPosts,
        loading: false,
        error: null
      };
    
    case POST_ACTIONS.ADD_POST:
      return {
        ...state,
        posts: [action.payload, ...state.posts],
        totalPosts: state.totalPosts + 1
      };
    
    case POST_ACTIONS.UPDATE_POST:
      return {
        ...state,
        posts: state.posts.map(post => 
          post._id === action.payload._id ? action.payload : post
        )
      };
    
    case POST_ACTIONS.DELETE_POST:
      return {
        ...state,
        posts: state.posts.filter(post => post._id !== action.payload),
        totalPosts: Math.max(0, state.totalPosts - 1)
      };
    
    case POST_ACTIONS.APPEND_POSTS:
      return {
        ...state,
        posts: [...state.posts, ...action.payload.posts],
        totalPosts: action.payload.totalPosts,
        isLoadingMore: false
      };
    
    case POST_ACTIONS.SET_HAS_MORE:
      return {
        ...state,
        hasMore: action.payload
      };
    
    case POST_ACTIONS.SET_CURRENT_PAGE:
      return {
        ...state,
        currentPage: action.payload
      };
    
    case POST_ACTIONS.LIKE_POST:
      return {
        ...state,
        posts: state.posts.map(post => {
          if (post._id === action.payload.postId) {
            return {
              ...post,
              likes: [...post.likes, action.payload.userId]
            };
          }
          return post;
        })
      };
    
    case POST_ACTIONS.UNLIKE_POST:
      return {
        ...state,
        posts: state.posts.map(post => {
          if (post._id === action.payload.postId) {
            return {
              ...post,
              likes: post.likes.filter(id => id !== action.payload.userId)
            };
          }
          return post;
        })
      };
    
    case POST_ACTIONS.ADD_COMMENT:
      return {
        ...state,
        posts: state.posts.map(post => {
          if (post._id === action.payload.postId) {
            return {
              ...post,
              comments: [...post.comments, action.payload.comment]
            };
          }
          return post;
        })
      };
    
    case POST_ACTIONS.REMOVE_COMMENT:
      return {
        ...state,
        posts: state.posts.map(post => {
          if (post._id === action.payload.postId) {
            return {
              ...post,
              comments: post.comments.filter(comment => 
                comment._id !== action.payload.commentId
              )
            };
          }
          return post;
        })
      };
    
    case POST_ACTIONS.RESET_STATE:
      return initialState;
    
    default:
      return state;
  }
};

// Create context
const PostContext = createContext();

// Custom hook to use PostContext
export const usePosts = () => {
  const context = useContext(PostContext);
  if (!context) {
    throw new Error('usePosts must be used within a PostProvider');
  }
  return context;
};

// Provider component
export const PostProvider = ({ children }) => {
  const [state, dispatch] = useReducer(postReducer, initialState);
  const { user: currentUser } = useUser();

  // Helper function to get auth headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  // Fetch posts from feed
  const fetchPosts = async (page = 1, append = false) => {
    try {
      if (page === 1) {
        dispatch({ type: POST_ACTIONS.SET_LOADING, payload: true });
      }

      const response = await fetch(`/api/v1/posts/feed?page=${page}&limit=10`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const result = await response.json();
        
        if (append) {
          dispatch({
            type: POST_ACTIONS.APPEND_POSTS,
            payload: {
              posts: result.data,
              totalPosts: result.pagination.totalPosts
            }
          });
        } else {
          dispatch({
            type: POST_ACTIONS.SET_POSTS,
            payload: {
              posts: result.data,
              totalPosts: result.pagination.totalPosts
            }
          });
        }
        
        dispatch({ type: POST_ACTIONS.SET_HAS_MORE, payload: result.pagination.hasNext });
        dispatch({ type: POST_ACTIONS.SET_CURRENT_PAGE, payload: page });
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch posts');
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
      dispatch({ type: POST_ACTIONS.SET_ERROR, payload: error.message });
    }
  };

  // Create new post
  const createPost = async (postData) => {
    try {
      dispatch({ type: POST_ACTIONS.SET_LOADING, payload: true });

      const response = await fetch('/api/v1/posts', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(postData)
      });

      if (response.ok) {
        const result = await response.json();
        dispatch({ type: POST_ACTIONS.ADD_POST, payload: result.data });
        return { success: true, data: result.data };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create post');
      }
    } catch (error) {
      console.error('Error creating post:', error);
      dispatch({ type: POST_ACTIONS.SET_ERROR, payload: error.message });
      return { success: false, error: error.message };
    }
  };

  // Update post
  const updatePost = async (postId, updateData) => {
    try {
      const response = await fetch(`/api/v1/posts/${postId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updateData)
      });

      if (response.ok) {
        const result = await response.json();
        dispatch({ type: POST_ACTIONS.UPDATE_POST, payload: result.data });
        return { success: true, data: result.data };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update post');
      }
    } catch (error) {
      console.error('Error updating post:', error);
      return { success: false, error: error.message };
    }
  };

  // Delete post
  const deletePost = async (postId) => {
    try {
      const response = await fetch(`/api/v1/posts/${postId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        dispatch({ type: POST_ACTIONS.DELETE_POST, payload: postId });
        return { success: true };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete post');
      }
    } catch (error) {
      console.error('Error deleting post:', error);
      return { success: false, error: error.message };
    }
  };

  // Like post
  const likePost = async (postId) => {
    try {
      const response = await fetch(`/api/v1/posts/${postId}/like`, {
        method: 'POST',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        dispatch({
          type: POST_ACTIONS.LIKE_POST,
          payload: { postId, userId: currentUser?._id }
        });
        return { success: true };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to like post');
      }
    } catch (error) {
      console.error('Error liking post:', error);
      return { success: false, error: error.message };
    }
  };

  // Unlike post
  const unlikePost = async (postId) => {
    try {
      const response = await fetch(`/api/v1/posts/${postId}/like`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        dispatch({
          type: POST_ACTIONS.UNLIKE_POST,
          payload: { postId, userId: currentUser?._id }
        });
        return { success: true };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to unlike post');
      }
    } catch (error) {
      console.error('Error unliking post:', error);
      return { success: false, error: error.message };
    }
    };

  // Add comment
  const addComment = async (postId, commentText) => {
    try {
      const response = await fetch(`/api/v1/posts/${postId}/comment`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ text: commentText })
      });

      if (response.ok) {
        const result = await response.json();
        dispatch({
          type: POST_ACTIONS.ADD_COMMENT,
          payload: { postId, comment: result.data }
        });
        return { success: true, data: result.data };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add comment');
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      return { success: false, error: error.message };
    }
  };

  // Remove comment
  const removeComment = async (postId, commentId) => {
    try {
      const response = await fetch(`/api/v1/posts/${postId}/comment/${commentId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        dispatch({
          type: POST_ACTIONS.REMOVE_COMMENT,
          payload: { postId, commentId }
        });
        return { success: true };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to remove comment');
      }
    } catch (error) {
      console.error('Error removing comment:', error);
      return { success: false, error: error.message };
    }
  };

  // Load more posts
  const loadMorePosts = async () => {
    if (state.hasMore && !state.isLoadingMore) {
      await fetchPosts(state.currentPage + 1, true);
    }
  };

  // Search posts
  const searchPosts = async (query, page = 1) => {
    try {
      dispatch({ type: POST_ACTIONS.SET_LOADING, payload: true });

      const response = await fetch(`/api/v1/posts/search?q=${encodeURIComponent(query)}&page=${page}&limit=10`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const result = await response.json();
        dispatch({
          type: POST_ACTIONS.SET_POSTS,
          payload: {
            posts: result.data,
            totalPosts: result.pagination.totalPosts
          }
        });
        return { success: true, data: result.data };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to search posts');
      }
    } catch (error) {
      console.error('Error searching posts:', error);
      dispatch({ type: POST_ACTIONS.SET_ERROR, payload: error.message });
      return { success: false, error: error.message };
    }
  };

  // Get posts by hashtag
  const getPostsByHashtag = async (hashtag, page = 1) => {
    try {
      dispatch({ type: POST_ACTIONS.SET_LOADING, payload: true });

      const response = await fetch(`/api/v1/posts/hashtag/${encodeURIComponent(hashtag)}?page=${page}&limit=10`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const result = await response.json();
        dispatch({
          type: POST_ACTIONS.SET_POSTS,
          payload: {
            posts: result.data,
            totalPosts: result.pagination.totalPosts
          }
        });
        return { success: true, data: result.data };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch posts by hashtag');
      }
    } catch (error) {
      console.error('Error fetching posts by hashtag:', error);
      dispatch({ type: POST_ACTIONS.SET_ERROR, payload: error.message });
      return { success: false, error: error.message };
    }
  };

  // Reset state
  const resetState = () => {
    dispatch({ type: POST_ACTIONS.RESET_STATE });
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: POST_ACTIONS.SET_ERROR, payload: null });
  };

  // Context value
  const value = {
    // State
    posts: state.posts,
    loading: state.loading,
    error: state.error,
    currentPage: state.currentPage,
    hasMore: state.hasMore,
    isLoadingMore: state.isLoadingMore,
    totalPosts: state.totalPosts,
    
    // Actions
    fetchPosts,
    createPost,
    updatePost,
    deletePost,
    likePost,
    unlikePost,
    addComment,
    removeComment,
    loadMorePosts,
    searchPosts,
    getPostsByHashtag,
    resetState,
    clearError
  };

  return (
    <PostContext.Provider value={value}>
      {children}
    </PostContext.Provider>
  );
};

export default PostContext;
