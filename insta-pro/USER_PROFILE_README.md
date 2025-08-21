# User Profile Component

## Overview
The UserProfile component allows users to view other users' profiles when they search for them and click on the search results.

## Features

### 1. Profile Display
- **Profile Image**: Shows user's profile image or generates a colored avatar with initials if no image is available
- **User Information**: Displays username, full name, bio, location, website, and join date
- **Statistics**: Shows posts count, followers count, and following count

### 2. Interactive Elements
- **Follow/Unfollow Button**: Allows current user to follow or unfollow the profile owner
- **Message Button**: Navigates to messages with the profile owner
- **Back Button**: Returns to the previous page

### 3. Content Tabs
- **Posts Tab**: Displays user's posts in a grid layout
- **Tagged Tab**: Shows posts where the user is tagged

### 4. Responsive Design
- Mobile-friendly layout with proper spacing and typography
- Responsive grid for posts display

## Implementation Details

### Frontend Components
- `UserProfile.jsx`: Main component for displaying user profiles
- Updated `Nav.jsx`: Search functionality that navigates to user profiles
- Updated `UserSearch.jsx`: Search page that navigates to user profiles

### Backend API Endpoints
- `GET /api/v1/users/:id`: Fetch user data by ID
- `POST /api/v1/users/follow`: Follow a user
- `POST /api/v1/users/unfollow`: Unfollow a user

### Database Schema Updates
- Added `followers` array to User model
- Added `following` array to User model
- Added `posts` array to User model
- Added `joinedDate` field to User model

## Usage

### 1. Search for Users
Users can search for other users using the search bar in the navigation or the dedicated search page.

### 2. View User Profile
Click on any search result to navigate to that user's profile page.

### 3. Follow/Unfollow
Use the follow/unfollow button to manage your following relationships.

### 4. Send Message
Click the message button to start a conversation with the user.

## Route Structure
```
/profile/:userId - Dynamic route for user profiles
```

## Future Enhancements
- Real-time follower count updates
- Post creation and management
- Advanced privacy settings
- Story highlights
- Direct message integration
- Activity feed

## Testing
1. Start the backend server
2. Start the frontend development server
3. Search for users using the search functionality
4. Click on search results to view user profiles
5. Test follow/unfollow functionality
6. Test navigation between different sections

## Notes
- The component currently uses sample post data
- Real post integration can be added when the posts API is implemented
- Error handling is implemented for failed API calls
- Loading states are shown during data fetching
