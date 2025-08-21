import React, { useContext, useEffect, useState, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { UserContext } from '../../context/UserContext';
import axiosInstance from '../../utils/axioInstance';
import { API_PATHS } from '../../utils/apiPaths';
import { 
  Home, 
  Search, 
  Compass, 
  Film, 
  MessageCircle, 
  Heart, 
  PlusSquare, 
  User,
  Settings,
  LogOut
} from 'lucide-react';
import { toast } from 'react-toastify';

const SideMenu = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user: contextUser } = useContext(UserContext);
  const [userData, setUserData] = useState(null);
  const [hasFetched, setHasFetched] = useState(false);

  const fetchUserData = useCallback(async () => {
    if (hasFetched) return;
  
    try {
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
  
        setHasFetched(true);
        console.log('User data fetched successfully for:', username);
      }
    } catch (err) {
      console.error('Error fetching user info:', err);
      // Reset state on error
      setUserData(null);
      setHasFetched(false);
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

  // Listen for token changes (when user logs in/out)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'token') {
        console.log('Token changed, resetting user data');
        setUserData(null);
        setHasFetched(false);
        // Fetch new user data if token exists
        if (e.newValue) {
          setTimeout(() => fetchUserData(), 100);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [fetchUserData]);

  const currentUser = userData || contextUser;

  const menuItems = [
    { icon: <Home className="w-6 h-6" />, label: 'Home', path: '/', active: location.pathname === '/' },
    { icon: <Search className="w-6 h-6" />, label: 'Search', path: '/search', active: location.pathname === '/search' },
    { icon: <Compass className="w-6 h-6" />, label: 'Explore', path: '/explore', active: location.pathname === '/explore' },
    { icon: <Film className="w-6 h-6" />, label: 'Reels', path: '/reels', active: location.pathname === '/reels' },
    { icon: <MessageCircle className="w-6 h-6" />, label: 'Messages', path: '/messages', active: location.pathname === '/messages' },
    { icon: <Heart className="w-6 h-6" />, label: 'Notifications', path: '/notifications', active: location.pathname === '/notifications' },
    { icon: <PlusSquare className="w-6 h-6" />, label: 'Create', path: '/create', active: location.pathname === '/create' },
    { 
      icon: (
        <div className="relative">
          {currentUser?.profileImageUrl ? (
            <img
              src={currentUser.profileImageUrl}
              alt="Profile"
              className="w-6 h-6 rounded-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div 
            className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${!currentUser?.profileImageUrl ? 'flex' : 'hidden'}`}
            style={{
              backgroundColor: `hsl(${(currentUser?.username?.length || currentUser?.fullname?.length || 0) * 30 % 360}, 70%, 50%)`
            }}
          >
            {(currentUser?.username?.charAt(0) || currentUser?.fullname?.charAt(0) || 'U').toUpperCase()}
          </div>
        </div>
      ),
      label: 'Profile', 
      path: '/profile', 
      active: location.pathname === '/profile' 
    },
  ];
  const handleLogout = async () => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Error during logout');
    }
  };

  return (
    <div className="h-screen w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <Link to="/" className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">IP</span>
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            InstaPro
          </span>
        </Link>
      </div>

      {/* Main Menu */}
      <nav className="flex-1 px-3 py-4">
        <ul className="space-y-1">
          {menuItems.map((item, index) => (
            <li key={index}>
              <Link
                to={item.path}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                  item.active
                    ? 'bg-purple-50 text-purple-600 font-medium'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom Menu */}
      <div className="border-t border-gray-200 p-3">
        <ul className="space-y-1">
          <li>
            <Link
              to="/settings"
              className="flex items-center space-x-3 px-3 py-2.5 rounded-lg text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <Settings className="w-5 h-5" />
              <span>Settings</span>
            </Link>
          </li>
          <li>
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors text-left"
            >
              <LogOut className="w-5 h-5" />
              <span>Log out</span>
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default SideMenu;
