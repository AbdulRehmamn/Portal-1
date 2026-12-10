import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Inbox,
  Send,
  Users2,
  PhoneCall,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  MessageSquare,
  UserCog
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMessages } from '../../context/MessagesContext';
import { getInitials } from '../../utils/helpers';
import InstallPWAButton from '../common/InstallPWAButton';

export default function Sidebar({ onItemClick }) {
  const { user, logout, isAdmin } = useAuth();
  const { totalUnreadCount } = useMessages();
  const navigate = useNavigate();

  const navItems = [
    { to: '/inbox', label: 'Inbox', icon: Inbox, badge: totalUnreadCount > 0 ? totalUnreadCount : null },
    { to: '/messages/new', label: 'New Message', icon: Send },
    { to: '/contacts', label: 'Contacts', icon: Users2 },
    { to: '/templates', label: 'Templates', icon: FileText },
    ...(isAdmin ? [
      { to: '/numbers', label: 'Phone Numbers', icon: PhoneCall },
      { to: '/analytics', label: 'Analytics', icon: BarChart3 },
      // { to: '/users', label: 'Users', icon: UserCog },
      { to: '/settings', label: 'Settings', icon: Settings }
    ] : [])
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 h-full bg-[#0F172A] flex flex-col justify-between text-slate-300 select-none shrink-0 border-r border-slate-800">
      <div>
        <div className="h-16 flex items-center px-5 gap-3 border-b border-slate-800/80">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-blue-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <MessageSquare className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h1 className="font-bold text-base text-white tracking-tight leading-tight flex items-center gap-1.5">
              <span>SMS Portal</span>
              <span className="text-[10px] uppercase font-semibold tracking-wider bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded">
                {isAdmin ? 'Admin' : 'User'}
              </span>
            </h1>
            <p className="text-[11px] text-slate-400 font-medium">Business SMS Portal</p>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onItemClick}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25 font-semibold'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                {item.badge !== null && item.badge !== undefined && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-blue-500 text-white">{item.badge}</span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-slate-800 space-y-3">
        <InstallPWAButton variant="sidebar" />
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              {getInitials(user?.name || 'User')}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate leading-tight">{user?.name || 'Portal User'}</p>
              <p className="text-[11px] text-slate-400 truncate leading-tight">{user?.email || ''}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors shrink-0" title="Log Out">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
