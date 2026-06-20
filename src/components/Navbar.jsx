import React, { useState } from 'react';
import {
  Heart, Menu, X, User, LogOut, Bell, ChevronDown, Activity
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const { currentUser, logout, setPage } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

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
                <button className="relative w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center transition-colors">
                  <Bell className="w-5 h-5 text-slate-500" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full"></span>
                </button>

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
