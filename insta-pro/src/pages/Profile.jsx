import React, { useContext, useEffect, useState, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { UserContext } from '../context/UserContext';
import axiosInstance from '../utils/axioInstance';
import { API_PATHS } from '../utils/apiPaths'
import DashboardLayout from '../components/layouts/DashboardLayout';
import { 
  Grid, 
  UserPlus, 
  MessageCircle, 
  Bookmark, 
  Settings,
  Camera,
  MapPin,
  Link as LinkIcon,
  Calendar,
  Heart,
  MessageSquare,
  Share2
} from 'lucide-react';

const Profile = () => {
  const [activeTab, setActiveTab] = useState('posts');
  const { user: contextUser } = useContext(UserContext);
  const [displayedUser, setDisplayedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasFetched, setHasFetched] = useState(false);
  const [userData, setUserData] = useState(null);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [postsCount, setPostsCount] = useState(0);
  
  useEffect(() => {
    fetchUserData();
    fetchUserPosts();
  }, []);

  const fetchUserPosts = async () => {
    try {
      // You can implement this when you have a posts API endpoint
      // const response = await axiosInstance.get(`/api/v1/posts/user/${userData?._id}`);
      // Update posts state with real data
    } catch (err) {
      console.error('Error fetching user posts:', err);
    }
  };

  const fetchUserData = useCallback(async () => {
    if (hasFetched) return;
  
    try {
      setLoading(true);
      setError(null);
  
      // Fetch user info
      const userResponse = await axiosInstance.get(API_PATHS.AUTH.GET_USER_INFO);
  
      if (userResponse.data.success && userResponse.data.user) {
        const user = userResponse.data.user;
  
        // Ensure username exists on user object, fallback to email or fullname if not
        const username = user.username || user.email?.split('@')[0] || user.fullname || 'Unknown';
  
                // Set user data including username explicitly
        setUserData({
          ...user,
          username,
        });

        // Set counts from the new User model fields
        setFollowersCount(user.followers?.length || 0);
        setFollowingCount(user.following?.length || 0);
        setPostsCount(user.posts?.length || 0);

        setDisplayedUser(user);
        setHasFetched(true);
  
      } else {
        throw new Error(userResponse.data.message || 'Invalid response format');
      }
    } catch (err) {
      console.error('❌ Error fetching user info:', err);
      setError(err.message || 'Failed to fetch user info');
    } finally {
      setLoading(false);
    }
  }, [hasFetched]);
  
    useEffect(() => {
        if (!hasFetched && !displayedUser) {
            fetchUserData();
        }
    }, [fetchUserData, hasFetched, displayedUser]);

    useEffect(() => {
        if (!hasFetched && contextUser && !displayedUser) {
            setDisplayedUser(contextUser);
            setHasFetched(true);
            setLoading(false);
        }
    }, [contextUser, hasFetched, displayedUser]);

    const user = displayedUser || contextUser;

  // Sample posts data - replace with actual user posts from API when available
  const posts = [
    { id: 1, image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=300&fit=crop", likes: 234, comments: 12 },
    { id: 2, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&h=300&fit=crop", likes: 189, comments: 8 },
    { id: 3, image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&h=300&fit=crop", likes: 456, comments: 23 },
    { id: 4, image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=300&fit=crop", likes: 321, comments: 15 },
    { id: 5, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&h=300&fit=crop", likes: 278, comments: 19 },
    { id: 6, image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&h=300&fit=crop", likes: 512, comments: 31 }
  ];

  const taggedPosts = [
    { id: 7, image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=300&fit=crop", likes: 145, comments: 7 },
    { id: 8, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&h=300&fit=crop", likes: 98, comments: 5 }
  ];

  const savedPosts = [
    { id: 9, image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=300&fit=crop", likes: 567, comments: 34 },
    { id: 10, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&h=300&fit=crop", likes: 234, comments: 12 }
  ];

  const getPostsByTab = () => {
    switch (activeTab) {
      case 'posts':
        return posts;
      case 'saved':
        return savedPosts;
      case 'tagged':
        return taggedPosts;
      default:
        return posts;
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-screen">
          <div className="text-red-500 text-xl mb-4">{error}</div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            Retry
          </button>
        </div>
      </DashboardLayout>
    );
  }

  if (!userData) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-gray-500 text-xl">Loading user data...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Cover Image */}
          <div className="h-64 bg-gradient-to-br from-purple-400 via-pink-400 to-indigo-400 relative">
            <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            <button className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm text-white p-2 rounded-full hover:bg-white/30 transition-colors">
              <Camera className="w-5 h-5" />
            </button>
          </div>

          {/* Profile Info */}
          <div className="relative px-6 pb-6">
            {/* Avatar */}
            <div className="absolute -top-16 left-6">
              {userData?.profileImageUrl ? (
                <img
                  src={userData.profileImageUrl}
                  alt="Profile"
                  className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div 
                className={`w-32 h-32 rounded-full flex items-center justify-center text-white font-bold text-4xl border-4 border-white shadow-lg ${!userData?.profileImageUrl ? 'flex' : 'hidden'}`}
                style={{
                  backgroundColor: `hsl(${(userData?.username?.length || userData?.fullname?.length || 0) * 30 % 360}, 70%, 50%)`
                }}
              >
                {(userData?.username?.charAt(0) || userData?.fullname?.charAt(0) || 'U').toUpperCase()}
              </div>
            </div>

            {/* Profile Actions */}
            <div className="pt-20 flex justify-between items-start">
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900">{userData?.fullname || userData?.name || 'User'}</h1>
                <p className="text-gray-600">@{userData?.username || 'username'}</p>
                
                <p className="mt-3 text-gray-700 max-w-md">{userData?.bio || 'No bio yet'}</p>
                
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
                  {userData?.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{userData.location}</span>
                    </div>
                  )}
                  {userData?.website && (
                    <div className="flex items-center gap-1">
                      <LinkIcon className="w-4 h-4" />
                      <a href={`https://${userData.website}`} className="text-purple-600 hover:underline" target="_blank" rel="noopener noreferrer">
                        {userData.website}
                      </a>
                    </div>
                  )}
                  {userData?.joinedDate && (
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>Joined {new Date(userData.joinedDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex gap-6">
                  <div>
                    <span className="font-bold text-gray-900">{postsCount}</span>
                    <span className="text-gray-600 ml-1">posts</span>
                  </div>
                  <div>
                    <span className="font-bold text-gray-900">{followersCount}</span>
                    <span className="text-gray-600 ml-1">followers</span>
                  </div>
                  <div>
                    <span className="text-gray-900">{followingCount}</span>
                    <span className="text-gray-600 ml-1">following</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">

                  <Link to="/editProfile" className="text-white">Edit Profile</Link>
                </button>
                <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Settings className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>


        {/* Tab Navigation */}
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="border-b border-gray-200">
            <nav className="flex">
              <button
                onClick={() => setActiveTab('posts')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === 'posts'
                    ? 'text-purple-600 border-b-2 border-purple-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Grid className="w-4 h-4" />
                <span>Posts</span>
              </button>
              <button
                onClick={() => setActiveTab('saved')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === 'saved'
                    ? 'text-purple-600 border-b-2 border-purple-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>Saved</span>
              </button>
              <button
                onClick={() => setActiveTab('tagged')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === 'tagged'
                    ? 'text-purple-600 border-b-2 border-purple-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Tagged</span>
              </button>
            </nav>
          </div>

          {/* Posts Grid */}
          <div className="p-4">
            <div className="grid grid-cols-3 gap-1">
              {getPostsByTab().map((post) => (
                <div key={post.id} className="relative group aspect-square">
                  <img
                    src={post.image}
                    alt={`Post ${post.id}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-4 text-white">
                      <div className="flex items-center gap-1">
                        <Heart className="w-4 h-4" />
                        <span className="text-sm">{post.likes}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        <span className="text-sm">{post.comments}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
