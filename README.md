# InstaPro - Full-Stack Instagram Clone

A modern, full-featured Instagram clone built with React, Node.js, and MongoDB. This application provides a complete social media experience with real-time features, image sharing, and user interactions.

## 🚀 Live Demo
[Coming Soon - Deployed version will be available here]

## 📸 Screenshots
[Coming Soon - App screenshots will be added]

## ✨ Features

### 🔐 Authentication & User Management
- **Secure Registration & Login** - JWT-based authentication with bcrypt password hashing
- **Password Reset** - Email-based password recovery system
- **Profile Management** - Edit profile, bio, profile picture, and personal information
- **Account Privacy** - Private/Public account settings
- **User Search** - Real-time search functionality for users

### 📱 Core Social Features
- **Image/Video Posts** - Upload images with captions and hashtags
- **Stories** - Temporary 24-hour posts (coming soon)
- **Feed** - Personalized timeline with latest posts
- **Explore** - Discover new content and trending posts
- **Post Interactions** - Like, comment, and share posts
- **Save Posts** - Bookmark favorite posts for later

### 👥 Social Networking
- **Follow/Unfollow** - Follow other users and see their content
- **Close Friends** - Create exclusive content for close friends
- **Blocked Users** - Block and manage unwanted interactions
- **Notifications** - Real-time notifications for likes, comments, follows
- **Direct Messages** - Private messaging between users

### 🎨 User Experience
- **Responsive Design** - Fully responsive for mobile and desktop
- **Dark Mode** - Toggle between light and dark themes
- **Infinite Scroll** - Smooth infinite scrolling for feeds
- **Image Optimization** - Automatic image compression and optimization
- **Lazy Loading** - Performance-optimized image loading

### 🔧 Technical Features
- **Real-time Updates** - Live notifications and feed updates
- **File Upload** - Secure image upload with multer
- **Error Handling** - Comprehensive error handling and user feedback
- **Loading States** - Skeleton loaders and smooth transitions
- **Form Validation** - Client and server-side validation

## 🛠️ Tech Stack

### Frontend
- **React 19** - Modern React with hooks and context
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router v7** - Client-side routing
- **Axios** - HTTP client for API calls
- **React Hot Toast** - Toast notifications
- **Heroicons & Lucide React** - Icon libraries

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **Bcrypt.js** - Password hashing
- **Multer** - File upload handling
- **CORS** - Cross-origin resource sharing

### Development Tools
- **ESLint** - Code linting
- **PostCSS** - CSS processing
- **Nodemon** - Auto-restart on file changes

## 📁 Project Structure

```
insta-pro/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   └── server.js
├── insta-pro/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/
│   │   └── App.jsx
│   ├── public/
│   └── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/insta-pro.git
cd insta-pro
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Install frontend dependencies**
```bash
cd ../insta-pro
npm install
```

4. **Environment Variables**
Create a `.env` file in the backend directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

5. **Start the development servers**

Backend:
```bash
cd backend
npm run dev
```

Frontend:
```bash
cd insta-pro
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/reset-password` - Password reset
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user profile
- `POST /api/users/follow/:id` - Follow/unfollow user
- `GET /api/users/search` - Search users

### Posts
- `GET /api/posts` - Get all posts
- `GET /api/posts/:id` - Get post by ID
- `POST /api/posts` - Create new post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/like/:id` - Like/unlike post
- `POST /api/posts/comment/:id` - Add comment
- `GET /api/posts/user/:userId` - Get user's posts

### Upload
- `POST /api/upload` - Upload image

## 🎯 Key Components

### Frontend Components
- **PostCard** - Individual post display with interactions
- **PostUploader** - Image upload with preview and caption
- **UserSearch** - Real-time user search functionality
- **ProfileSetupModal** - Initial profile setup wizard
- **DashboardLayout** - Main app layout with navigation
- **SettingsSideMenu** - Account settings navigation

### Backend Controllers
- **authController** - Authentication logic
- **postController** - Post CRUD operations
- **userController** - User management
- **uploadController** - File upload handling

## 🎨 UI/UX Features

### Responsive Design
- Mobile-first approach
- Breakpoints: sm, md, lg, xl
- Touch-friendly interactions

### Dark Mode
- System preference detection
- Manual toggle option
- Persistent user preference

### Loading States
- Skeleton loaders for posts
- Spinner for async operations
- Progressive image loading

## 🔐 Security Features

- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - Bcrypt with salt rounds
- **Input Validation** - Server and client-side validation
- **File Upload Security** - File type and size validation
- **CORS Protection** - Cross-origin request handling

## 📊 Performance Optimizations

- **Image Optimization** - Automatic compression
- **Lazy Loading** - Images and components
- **Code Splitting** - Route-based splitting
- **Caching** - Browser and server caching
- **Database Indexing** - Optimized queries

## 🧪 Testing

[Coming Soon - Testing documentation]

## 🚀 Deployment

### Frontend Deployment (Vercel)
```bash
cd insta-pro
npm run build
vercel --prod
```

### Backend Deployment (Heroku)
```bash
cd backend
heroku create
git push heroku main
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Instagram for the inspiration
- React community for amazing tools
- Tailwind CSS for the design system
- All contributors and supporters

## 📞 Support

For support, email comradenmc@gmail.com.

## 🛣️ Roadmap

- [ ] Stories feature
- [ ] Reels (short videos)
- [ ] Live streaming
- [ ] Shopping integration
- [ ] Advanced analytics
- [ ] Push notifications
- [ ] PWA support
- [ ] Multi-language support

---

Made with ❤️ by yoni
