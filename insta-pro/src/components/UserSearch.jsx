import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axioInstance';
import { API_PATHS } from '../utils/apiPaths';
import { Search } from 'lucide-react';

const UserSearch = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const token = localStorage.getItem('token');

    const searchUsers = async (query) => {
        if (!query.trim()) {
            setSearchResults([]);
            return;
        }

        console.log('Starting search for query:', query);
        console.log('Token exists:', !!token);
        if (token) {
            console.log('Token length:', token.length);
        }

        setLoading(true);
        setError(null);

        try {
            const response = await axiosInstance.get(`${API_PATHS.USERS.SEARCH}?q=${query}`);

            console.log('Search response:', response.data);
            console.log('Response data type:', typeof response.data);
            console.log('Response data keys:', Object.keys(response.data));
            
            // Ensure we always get an array
            let users = [];
            if (Array.isArray(response.data)) {
                users = response.data;
                console.log('Case 1: response.data is array');
            } else if (response.data && Array.isArray(response.data.users)) {
                users = response.data.users;
                console.log('Case 2: response.data.users is array');
            } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
                users = response.data.data;
                console.log('Case 3: response.data.data is array');
            } else {
                console.log('No valid array found in response');
            }
            console.log('Final users array:', users);
            setSearchResults(users);
        } catch (err) {
            setError(err.response?.data?.message || 'Search failed');
            console.error('Search error:', err);
        } finally {
            setLoading(false);
        }
    };

    // Debounced search
    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            searchUsers(searchQuery);
        }, 300);

        return () => clearTimeout(delayDebounce);
    }, [searchQuery]);

    return (
        <div className="max-w-2xl mx-auto p-4">
            <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                    type="text"
                    placeholder="Search users by username or name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
            </div>

            {loading && (
                <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto"></div>
                </div>
            )}

            {error && (
                <div className="text-red-500 text-center py-4">{error}</div>
            )}

            <div className="space-y-3">
                {searchResults.map((user) => (
                    <div
                        key={user._id}
                        className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer"
                        onClick={() => navigate(`/profile/${user._id}`)}
                    >
                        {user.profileImageUrl ? (
                            <img
                                src={user.profileImageUrl}
                                alt={user.username || user.fullname || 'User'}
                                className="w-12 h-12 rounded-full object-cover"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.nextSibling.style.display = 'flex';
                                }}
                            />
                        ) : null}
                        <div 
                            className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg ${!user.profileImageUrl ? 'flex' : 'hidden'}`}
                            style={{
                                backgroundColor: `hsl(${(user.username?.length || user.fullname?.length || 0) * 30 % 360}, 70%, 50%)`
                            }}
                        >
                            {(user.username?.charAt(0) || user.fullname?.charAt(0) || 'U').toUpperCase()}
                        </div>
                        <div>
                            <p className="font-semibold text-gray-900">
                                {user.username || user.fullname || 'Unknown User'}
                            </p>
                            {user.username && user.fullname && user.username !== user.fullname && (
                                <p className="text-sm text-gray-500">{user.fullname}</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {searchResults.length === 0 && searchQuery && !loading && (
                <div className="text-center py-8 text-gray-500">
                    No users found for "{searchQuery}"
                </div>
            )}
        </div>
    );
};

export default UserSearch;
