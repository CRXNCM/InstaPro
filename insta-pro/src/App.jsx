import SideMenu from "./components/layouts/SideMenu";
import Login from "./components/auth/Login";
import SignUp from "./components/auth/SignUp";
import Profile from "./pages/Profile";
import UserProfile from "./pages/UserProfile";
import Home from "./pages/Home";
import Messages from "./pages/Messages";
import Notifications from "./pages/Notifications";
import Explore from "./pages/Explore";
import Create from "./pages/Create";
import EditProfile from "./pages/accounts/EditProfile";
import { UserProvider } from './context/UserContext';
import { PostProvider } from './context/PostContext';
import ProfileSetupWrapper from './components/ProfileSetupWrapper';
import AccountPrivacy from "./pages/accounts/AccountPrivacy";
import CloseFriends from "./pages/accounts/CloseFriends";
import Blocked from "./pages/accounts/blocked";
import Search from './pages/Search';

import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

function App() {
  return (
    <div>
      <UserProvider>
        <PostProvider>
          <Router>
            <Routes>
            <Route path="/" element={<Root />} />
            <Route path="/login" exact element={<Login />} />
            <Route path="/signUp" exact element={<SignUp />} />
            <Route path="/dashboard" exact element={
              <ProfileSetupWrapper>
                <Home />
              </ProfileSetupWrapper>
            } />
            <Route path="/profile" exact element={
              <ProfileSetupWrapper>
                <Profile />
              </ProfileSetupWrapper>
            } />
            <Route path="/profile/:userId" exact element={
              <ProfileSetupWrapper>
                <UserProfile />
              </ProfileSetupWrapper>
            } />
            <Route path="/messages" exact element={
              <ProfileSetupWrapper>
                <Messages />
              </ProfileSetupWrapper>
            } />
            <Route path="/notifications" exact element={
              <ProfileSetupWrapper>
                <Notifications />
              </ProfileSetupWrapper>
            } />
            <Route path="/search" exact element={
              <ProfileSetupWrapper>
                <Search />
              </ProfileSetupWrapper>
            } />
            <Route path="/explore" exact element={
              <ProfileSetupWrapper>
                <Explore />
              </ProfileSetupWrapper>
            } />
            <Route path="/create" exact element={
              <ProfileSetupWrapper>
                <Create />
              </ProfileSetupWrapper>
            } />
            <Route path="/editProfile" exact element={
              <ProfileSetupWrapper>
                <EditProfile />
              </ProfileSetupWrapper>
            } />
            <Route path="/accountprivacy" exact element={
              <ProfileSetupWrapper>
                <AccountPrivacy />
              </ProfileSetupWrapper>
            } />
            <Route path="/closefriends" exact element={
              <ProfileSetupWrapper>
                <CloseFriends />
              </ProfileSetupWrapper>
            } />
            <Route path="/blocked" exact element={
              <ProfileSetupWrapper>
                <Blocked />
              </ProfileSetupWrapper>
            } />
                      </Routes>
          </Router>
        </PostProvider>
        </UserProvider>
      </div>
  );
}

export default App;

const Root = () => {
  const isLoggedIn = localStorage.getItem('token');
  return isLoggedIn ? <Navigate to='/dashboard' /> : <Navigate to='/login' />;
};
