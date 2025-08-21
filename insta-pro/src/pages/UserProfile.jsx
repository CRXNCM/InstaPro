import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserContext } from '../context/UserContext';
import axiosInstance from '../utils/axioInstance';
import { API_PATHS } from '../utils/apiPaths';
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
  Share2,
  ArrowLeft,
  MoreHorizontal
} from 'lucide-react';

const UserProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useContext(UserContext);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('posts');
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [postsCount, setPostsCount] = useState(0);
  const [userPosts, setUserPosts] = useState([]);
  const [taggedPosts, setTaggedPosts] = useState([]);
  
  useEffect(() => {
    if (userId) {
      fetchUserData();
      fetchUserPosts();
    }
  }, [userId]);

  const fetchUserPosts = async () => {
    try {
      const response = await axiosInstance.get(`${API_PATHS.POSTS.GET_USER_POSTS}/${userId}`);
      if (response.data.success) {
        setUserPosts(response.data.posts || []);
        setTaggedPosts(response.data.taggedPosts || []);
      }
    } catch (err) {
      console.error('Error fetching user posts:', err);
    }
  };

  const fetchUserData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await axiosInstance.get(API_PATHS.USERS.GET_BY_ID.replace(':id', userId));

      if (response.data.success && response.data.user) {
        const user = response.data.user;
        setUserData(user);
        setFollowersCount(user.followers?.length || 0);
        setFollowingCount(user.following?.length || 0);
        setPostsCount(user.posts?.length || 0);
        
        if (currentUser && currentUser.following) {
          setIsFollowing(currentUser.following.includes(userId));
        }
      } else {
        throw new Error(response.data.message || 'Failed to fetch user data');
      }
    } catch (err) {
      console.error('Error fetching user data:', err);
      setError(err.response?.data?.message || 'Failed to fetch user data');
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    try {
      const endpoint = isFollowing ? API_PATHS.USERS.UNFOLLOW : API_PATHS.USERS.FOLLOW;
      const response = await axiosInstance.post(endpoint, { userId });
      
      if (response.data.success) {
        setIsFollowing(!isFollowing);
        setFollowersCount(prev => isFollowing ? prev - 1 : prev + 1);
      }
    } catch (err) {
      console.error('Error following/unfollowing user:', err);
    }
  };

  const handleMessage = () => {
    navigate(`/messages?user=${userId}`);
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
            onClick={() => navigate(-1)}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>
        </div>
      </DashboardLayout>
    );
  }

  if (!userData) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-gray-500 text-xl">User not found</div>
        </div>
      </DashboardLayout>
    );
  }


  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-8">
            <div className="relative">
              {userData.profileImageUrl ? (
                <img
                  src={userData.profileImageUrl}
                  alt={userData.username || userData.fullname || 'User'}
                  className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover border-4 border-white shadow-lg"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div 
                className={`w-24 h-24 md:w-32 md:h-32 rounded-full flex items-center justify-center text-white font-bold text-3xl md:text-4xl border-4 border-white shadow-lg ${!userData.profileImageUrl ? 'flex' : 'hidden'}`}
                style={{
                  backgroundColor: `hsl(${(userData.username?.length || userData.fullname?.length || 0) * 30 % 360}, 70%, 50%)`
                }}
              >
                {(userData.username?.charAt(0) || userData.fullname?.charAt(0) || 'U').toUpperCase()}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                    {userData.username || userData.fullname || 'Unknown User'}
                  </h1>
                  {userData.fullname && userData.username && userData.fullname !== userData.username && (
                    <p className="text-lg text-gray-600 mb-2">{userData.fullname}</p>
                  )}
                  {userData.bio && (
                    <p className="text-gray-700 mb-3">{userData.bio}</p>
                  )}
                </div>

                <div className="flex items-center space-x-3">
                  {currentUser && currentUser._id !== userId && (
                    <>
                      <button
                        onClick={handleFollow}
                        className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                          isFollowing
                            ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                            : 'bg-purple-600 text-white hover:bg-purple-700'
                        }`}
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                      <button
                        onClick={handleMessage}
                        className="px-6 py-2 bg-gray-100 text-gray-800 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                      >
                        Message
                      </button>
                    </>
                  )}
                  <button className="p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center space-x-8 text-sm">
                <div className="text-center">
                  <span className="block font-semibold text-gray-900">{postsCount}</span>
                  <span className="text-gray-600">posts</span>
                </div>
                <div className="text-center">
                  <span className="block font-semibold text-gray-900">{followersCount}</span>
                  <span className="text-gray-600">followers</span>
                </div>
                <div className="text-center">
                  <span className="block font-semibold text-gray-900">{followingCount}</span>
                  <span className="text-gray-600">following</span>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {userData.location && (
                  <div className="flex items-center space-x-2 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{userData.location}</span>
                  </div>
                )}
                {userData.website && (
                  <div className="flex items-center space-x-2 text-gray-600">
                    <LinkIcon className="w-4 h-4" />
                    <a href={userData.website} target="_blank" rel="noopener noreferrer" className="text-purple-600 hover:underline">
                      {userData.website}
                    </a>
                  </div>
                )}
                {userData.joinedDate && (
                  <div className="flex items-center space-x-2 text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>Joined {new Date(userData.joinedDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'posts', label: 'Posts', count: postsCount },
                { id: 'tagged', label: 'Tagged', count: taggedPosts.length }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className="ml-2 text-gray-400">({tab.count})</span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'posts' && (
              <div>
                {userPosts.length > 0 ? (
                  <div className="grid grid-cols-3 gap-4">
                    {userPosts.map((post) => (
                      <div key={post.id} className="relative group cursor-pointer">
                        <img
                          src={post.image}
                          alt={`Post ${post.id}`}
                          className="w-full h-64 object-cover rounded-lg"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 rounded-lg flex items-center justify-center">
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-white text-center">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-2">
                                <Heart className="w-5 h-5" />
                                <span>{post.likes}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <MessageSquare className="w-5 h-5" />
                                <span>{post.comments}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
                    <p className="text-gray-500">When {userData.username || userData.fullname || 'this user'} shares photos and videos, they'll appear here.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'tagged' && (
              <div>
                {taggedPosts.length > 0 ? (
                  <div className="grid grid-cols-3 gap-4">
                    {taggedPosts.map((post) => (
                      <div key={post.id} className="relative group cursor-pointer">
                        <img
                          src={post.image}
                          alt={`Tagged post ${post.id}`}
                          className="w-full h-64 object-cover rounded-lg"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 rounded-lg flex items-center justify-center">
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-white text-center">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-2">
                                <Heart className="w-5 h-5" />
                                <span>{post.likes}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <MessageSquare className="w-5 h-5" />
                                <span>{post.comments}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No tagged posts</h3>
                    <p className="text-gray-500">Photos and videos where {userData.username || userData.fullname || 'this user'} is tagged will appear here.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default UserProfile;
