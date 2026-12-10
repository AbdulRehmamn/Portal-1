import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import MobileHeader from './MobileHeader';

export default function AppLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Determine current page title
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith('/inbox')) return 'SMS Inbox';
    if (path.startsWith('/messages/new')) return 'New Message';
    if (path.startsWith('/contacts')) return 'Contacts';
    if (path.startsWith('/numbers')) return 'Phone Numbers';
    if (path.startsWith('/templates')) return 'Templates';
    if (path.startsWith('/analytics')) return 'Analytics';
    if (path.startsWith('/users')) return 'User Management';
    if (path.startsWith('/settings')) return 'Settings';
    return 'SMS Portal';
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 dark:bg-slate-950 font-sans">
      {/* Desktop Fixed Sidebar */}
      <div className="hidden lg:flex h-full">
        <Sidebar />
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer Sidebar */}
      <div
        className={`lg:hidden fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar onItemClick={() => setIsMobileMenuOpen(false)} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <MobileHeader
          onToggleMenu={() => setIsMobileMenuOpen((prev) => !prev)}
          title={getPageTitle()}
        />

        <main className="flex-1 min-w-0 h-full overflow-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
