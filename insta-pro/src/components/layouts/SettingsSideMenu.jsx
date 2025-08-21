import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  User,
  Bell,
  Lock,
  Star,
  Slash,
  EyeOff,
  MessageCircle,
  AtSign,
  MessageSquare,
  Repeat,
  UserX,
  Eye,
} from 'lucide-react';

const SettingsSideMenu = () => {
  const location = useLocation();

  const menuGroups = [
    {
      title: 'How you use Instagram',
      items: [
        { icon: <User className="w-6 h-6" />, label: 'Edit profile', path: '/editProfile', active: location.pathname === '/editProfile' },
        { icon: <Bell className="w-6 h-6" />, label: 'Notifications', path: '/notifications', active: location.pathname === '/notifications' },
      ],
    },
    {
      title: 'Who can see your content',
      items: [
        { icon: <Lock className="w-6 h-6" />, label: 'Account privacy', path: '/accountprivacy', active: location.pathname === '/accountprivacy' },
        { icon: <Star className="w-6 h-6" />, label: 'Close Friends', path: '/accounts/closefriends', active: location.pathname === '/accounts/closefriends' },
        { icon: <Slash className="w-6 h-6" />, label: 'Blocked', path: '/accounts/blocked', active: location.pathname === '/accounts/blocked' },
        //{ icon: <EyeOff className="w-6 h-6" />, label: 'Hide story and live', path: '/accounts/hide-story-live' },
      ],
    },
    /*{
      title: 'How others can interact with you',
      items: [
        { icon: <MessageCircle className="w-6 h-6" />, label: 'Messages and story replies', path: '/accounts/messages-story-replies' },
        { icon: <AtSign className="w-6 h-6" />, label: 'Tags and mentions', path: '/accounts/tags-mentions' },
        { icon: <MessageSquare className="w-6 h-6" />, label: 'Comments', path: '/accounts/comments' },
        { icon: <Repeat className="w-6 h-6" />, label: 'Sharing and reuse', path: '/accounts/sharing-reuse' },
        { icon: <UserX className="w-6 h-6" />, label: 'Restricted accounts', path: '/accounts/restricted-accounts' },
        { icon: <Eye className="w-6 h-6" />, label: 'Hidden Words', path: '/accounts/hidden-words' },
      ],
    },*/
  ];

  return (
    <div className="h-screen w-64 bg-[#121212] text-white flex flex-col">
      {/* Title */}
      <div className="p-6 border-b border-gray-800">
        <h2 className="text-lg font-semibold">Settings</h2>
      </div>

      {/* Menu Groups */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto">
        {menuGroups.map((group, idx) => (
          <div key={idx} className="mb-8 last:mb-0">
            <h3 className="mb-3 text-xs font-semibold text-gray-500 uppercase">{group.title}</h3>
            <ul className="space-y-1">
              {group.items.map((item, index) => {
                const isActive = location.pathname === item.path;
                return (
                  <li key={index}>
                    <Link
                      to={item.path}
                      className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                        isActive
                          ? 'bg-gray-700 text-white font-semibold'
                          : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
};

export default SettingsSideMenu;
