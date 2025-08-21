import React from 'react';
import SettingsSideMenu from './SettingsSideMenu';
import Nav from './Nav';

const AccountLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Top Navigation */}
      <Nav />

      <div className="flex h-screen pt-16">
        {/* Sidebar */}
        <SettingsSideMenu />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-gray-900">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AccountLayout;
