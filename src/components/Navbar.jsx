import React, { useState } from 'react';
import {
  Heart, Menu, X, User, LogOut, Bell, ChevronDown, Activity
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const { currentUser, logout, setPage, notifications, markNotificationRead } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const unreadCount = (notifications || []).filter(n => !n.is_read).length;

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => setPage(currentUser ? 'dashboard' : 'home')}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-teal-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Heart className="w-5 h-5 text-white" fill="white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-base font-bold text-slate-800">MediCare Pro</span>
              <span className="text-[10px] font-medium text-teal-600 uppercase tracking-wider">Premium Health</span>
            </div>
          </button>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {currentUser ? (
              <>
                {/* Notification bell */}
                <div className="relative">
                  <button
                    onClick={() => setNotificationsOpen(open => !open)}
                    className="relative w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center transition-colors"
                    title="Notifications"
                  >
                    <Bell className="w-5 h-5 text-slate-500" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-rose-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>
                  {notificationsOpen && (
                    <div className="absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-2xl border border-slate-100 shadow-2xl overflow-hidden">
                      <div className="px-4 py-3 border-b border-slate-100">
                        <p className="text-sm font-bold text-slate-800">Notifications</p>
                        <p className="text-xs text-slate-500">{unreadCount} unread update{unreadCount === 1 ? '' : 's'}</p>
                      </div>
                      <div className="max-h-80 overflow-y-auto scrollbar-thin">
                        {(notifications || []).length === 0 ? (
                          <div className="px-4 py-8 text-center text-sm text-slate-400">No notifications yet.</div>
                        ) : (
                          notifications.slice(0, 8).map(item => (
                            <button
                              key={item.id}
                              onClick={() => !item.is_read && markNotificationRead(item.id)}
                              className={`w-full text-left px-4 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors ${item.is_read ? 'bg-white' : 'bg-primary-50/60'}`}
                            >
                              <div className="flex items-start gap-3">
                                <span className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${item.is_read ? 'bg-slate-200' : 'bg-primary-500'}`}></span>
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-slate-800 truncate">{item.title}</p>
                                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{item.message}</p>
                                </div>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User info pill */}
                <div className="hidden sm:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
                  <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-teal-500 rounded-lg flex items-center justify-center overflow-hidden">
                    {currentUser.profile_image_url ? (
                      <img src={currentUser.profile_image_url} alt={currentUser.name} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <div className="flex flex-col leading-none">
                    <span className="text-xs font-semibold text-slate-700">{currentUser.name.split(' ')[0]}</span>
                    <span className="text-[10px] text-slate-400 capitalize">{currentUser.role}</span>
                  </div>
                </div>

                <button
                  onClick={logout}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <button onClick={() => setPage('login')} className="btn-secondary text-sm py-2 px-4">Login</button>
                <button onClick={() => setPage('register')} className="btn-primary text-sm py-2 px-4">Get Started</button>
              </>
            )}

            {/* Mobile menu */}
            <button
              className="sm:hidden w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
