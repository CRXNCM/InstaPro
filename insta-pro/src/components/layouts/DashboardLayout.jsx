import React from 'react';
import SideMenu from './SideMenu';
import Nav from './Nav';

const DashboardLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <Nav />
      
      <div className="flex h-screen pt-16">
        {/* Sidebar */}
        <SideMenu />
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
