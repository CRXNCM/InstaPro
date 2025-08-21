import React, { useContext, useEffect, useState, useCallback } from 'react';
import { UserContext } from '../context/UserContext';
import axiosInstance from '../utils/axioInstance';
import { API_PATHS } from '../utils/apiPaths';
import DashboardLayout from '../components/layouts/DashboardLayout';
import { Heart, MessageCircle, UserPlus, Bell, Clock } from 'lucide-react';

const Notifications = () => {
  const { user: contextUser } = useContext(UserContext);
  const [userData, setUserData] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);

  // Mock notifications data - replace with actual API calls
  const mockNotifications = [
    {
      id: 1,
      type: 'like',
      user: {
        username: 'johndoe',
        fullname: 'John Doe',
        profileImageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face'
      },
      postImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=100&h=100&fit=crop',
      message: 'liked your post',
      time: '2 hours ago'
    },
    {
      id: 2,
      type: 'comment',
      user: {
        username: 'janedoe',
        fullname: 'Jane Smith',
        profileImageUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop&crop=face'
      },
      postImage: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=100&h=100&fit=crop',
      message: 'commented: "Amazing shot!"',
      time: '4 hours ago'
    },
    {
      id: 3,
      type: 'follow',
      user: {
        username: 'alex_wilson',
        fullname: 'Alex Wilson',
        profileImageUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face'
      },
      message: 'started following you',
      time: '1 day ago'
    }
  ];

  const fetchUserData = useCallback(async () => {
    if (hasFetched) return;

    try {
      const userResponse = await axiosInstance.get(API_PATHS.AUTH.GET_USER_INFO);
      
      if (userResponse.data.success && userResponse.data.user) {
        const user = userResponse.data.user;
        setUserData(user);
        setHasFetched(true);
      }
    } catch (err) {
      console.error('Error fetching user info:', err);
      setUserData(null);
    }
  }, [hasFetched]);

  useEffect(() => {
    if (!hasFetched && !userData) {
      fetchUserData();
    }
  }, [fetchUserData, hasFetched, userData]);

  useEffect(() => {
    if (!hasFetched && contextUser && !userData) {
      setUserData(contextUser);
      setHasFetched(true);
    }
  }, [contextUser, hasFetched, userData]);

  useEffect(() => {
    // Simulate loading notifications
    setTimeout(() => {
      setNotifications(mockNotifications);
      setLoading(false);
    }, 1000);
  }, []);

  const currentUser = userData || contextUser;

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'like':
        return <Heart className="w-5 h-5 text-red-500" />;
      case 'comment':
        return <MessageCircle className="w-5 h-5 text-blue-500" />;
      case 'follow':
        return <UserPlus className="w-5 h-5 text-green-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto p-6">
          <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
            <p className="text-gray-600 mt-1">Stay updated with your latest activities</p>
          </div>

          <div className="divide-y divide-gray-200">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No notifications yet</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div key={notification.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      {notification.user.profileImageUrl ? (
                        <img
                          src={notification.user.profileImageUrl}
                          alt={notification.user.fullname}
                          className="w-10 h-10 rounded-full object-cover"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div 
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold ${!notification.user.profileImageUrl ? 'flex' : 'hidden'}`}
                        style={{
                          backgroundColor: `hsl(${(notification.user.username?.length || 0) * 30 % 360}, 70%, 50%)`
                        }}
                      >
                        {(notification.user.username?.charAt(0) || 'U').toUpperCase()}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-gray-900">{notification.user.fullname}</span>
                        <span className="text-gray-600">@{notification.user.username}</span>
                      </div>
                      <p className="text-gray-700 mt-1">{notification.message}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        {getNotificationIcon(notification.type)}
                        <span className="text-sm text-gray-500">{notification.time}</span>
                      </div>
                    </div>

                    {notification.postImage && (
                      <img
                        src={notification.postImage}
                        alt="Post"
                        className="w-12 h-12 rounded object-cover"
                      />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Current User Profile Section */}
        {currentUser && (
          <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Your Profile</h2>
            <div className="flex items-center space-x-3">
              {currentUser.profileImageUrl ? (
                <img
                  src={currentUser.profileImageUrl}
                  alt="Your profile"
                  className="w-12 h-12 rounded-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div 
                className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${!currentUser.profileImageUrl ? 'flex' : 'hidden'}`}
                style={{
                  backgroundColor: `hsl(${(currentUser.username?.length || currentUser.fullname?.length || 0) * 30 % 360}, 70%, 50%)`
                }}
              >
                {(currentUser.username?.charAt(0) || currentUser.fullname?.charAt(0) || 'U').toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{currentUser.fullname || currentUser.name}</p>
                <p className="text-gray-600">@{currentUser.username}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Notifications;
