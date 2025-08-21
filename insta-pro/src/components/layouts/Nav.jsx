import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axiosInstance from '../../utils/axioInstance';
import { API_PATHS } from '../../utils/apiPaths';
import { 
  Instagram, 
  Search, 
  Home, 
  Compass, 
  Film, 
  PlusSquare, 
  Heart, 
  MessageCircle,
  User,
  Menu,
  X
} from 'lucide-react';

const Nav = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [error, setError] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const resultsRef = useRef(null);



  const navItems = [
    { icon: <Home className="w-6 h-6" />, label: 'Home', path: '/', active: location.pathname === '/' },
    { icon: <Compass className="w-6 h-6" />, label: 'Explore', path: '/explore', active: location.pathname === '/explore' },
    { icon: <Film className="w-6 h-6" />, label: 'Reels', path: '/reels', active: location.pathname === '/reels' },
    { icon: <PlusSquare className="w-6 h-6" />, label: 'Create', path: '/create', active: location.pathname === '/create' },
    { icon: <Heart className="w-6 h-6" />, label: 'Notifications', path: '/notifications', active: location.pathname === '/notifications' },
    { icon: <MessageCircle className="w-6 h-6" />, label: 'Messages', path: '/messages', active: location.pathname === '/messages' },
    { icon: <User className="w-6 h-6" />, label: 'Profile', path: '/profile', active: location.pathname === '/profile' },
  ];

  // Simple search function - no complex logic
  const performSearch = async (query) => {
    if (!query || query.trim() === '') {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axiosInstance.get(`${API_PATHS.USERS.SEARCH}?q=${query}`);

      let users = [];
      if (response.data && Array.isArray(response.data.users)) {
        users = response.data.users;
      } else if (response.data && Array.isArray(response.data)) {
        users = response.data;
      }

      setSearchResults(users);
      setShowSearchResults(true);
    } catch (err) {
      console.error('Search error:', err);
      setError('Search failed');
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Simple debounced search
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    const timer = setTimeout(() => {
      performSearch(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target) &&
          resultsRef.current && !resultsRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleUserClick = (userId) => {
    setShowSearchResults(false);
    setSearchQuery('');
    navigate(`/profile/${userId}`);
  };

  // Simple input change handler
  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
  };

  const SearchInput = ({ className, placeholder = "Search" }) => (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Search className="h-5 w-5 text-gray-400" />
      </div>
      <input
        ref={searchRef}
        type="text"
        placeholder={placeholder}
        value={searchQuery}
        onChange={handleInputChange}
        className={`block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-full leading-5 bg-gray-50 text-gray-900 placeholder-gray-500 focus:outline-none focus:bg-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 sm:text-sm ${className}`}
      />
    </div>
  );

  const SearchResults = () => {
    if (!showSearchResults) return null;

    return (
      <div 
        ref={resultsRef}
        className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto"
      >
        {loading && (
          <div className="p-4 text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-500 mx-auto"></div>
          </div>
        )}

        {error && (
          <div className="p-4 text-red-500 text-center text-sm">{error}</div>
        )}

        {!loading && !error && searchResults.length > 0 && searchResults.map((user) => (
          <div
            key={user._id}
            className="flex items-center space-x-3 p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
            onClick={() => handleUserClick(user._id)}
          >
            {user.profileImageUrl ? (
                <img
                    src={user.profileImageUrl}
                    alt={user.username || user.fullname || 'User'}
                    className="w-10 h-10 rounded-full object-cover"
                    onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                    }}
                />
            ) : null}
            <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${!user.profileImageUrl ? 'flex' : 'hidden'}`}
                style={{
                    backgroundColor: `hsl(${(user.username?.length || user.fullname?.length || 0) * 30 % 360}, 70%, 50%)`
                }}
            >
                {(user.username?.charAt(0) || user.fullname?.charAt(0) || 'U').toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 text-sm truncate">
                {user.username || user.fullname || 'Unknown User'}
              </p>
              {user.username && user.fullname && user.username !== user.fullname && (
                <p className="text-xs text-gray-500 truncate">{user.fullname}</p>
              )}
            </div>
          </div>
        ))}

        {!loading && !error && searchResults.length === 0 && searchQuery && (
          <div className="p-4 text-center text-gray-500 text-sm">
            No users found for "{searchQuery}"
          </div>
        )}
      </div>
    );
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">IP</span>
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent hidden sm:block">
                InstaPro
              </span>
            </Link>
          </div>

          {/* Search Bar - Desktop */}
          <div className="hidden md:block flex-1 max-w-md mx-8 relative">
            <SearchInput />
            <SearchResults />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {navItems.map((item, index) => (
              <Link
                key={index}
                to={item.path}
                className={`p-2 rounded-lg transition-all duration-200 ${
                  item.active
                    ? 'text-purple-600 bg-purple-50'
                    : 'text-gray-600 hover:text-purple-600 hover:bg-gray-50'
                }`}
                title={item.label}
              >
                {item.icon}
              </Link>
            ))}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-md text-gray-600 hover:text-purple-600 hover:bg-gray-50 transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navItems.map((item, index) => (
              <Link
                key={index}
                to={item.path}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-base font-medium transition-colors ${
                  item.active
                    ? 'bg-purple-50 text-purple-600'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
          
          {/* Mobile Search */}
          <div className="px-4 pb-4 relative">
            <SearchInput placeholder="Search users..." />
            <SearchResults />
          </div>
        </div>
      )}
    </nav>
  );
};

export default Nav;
