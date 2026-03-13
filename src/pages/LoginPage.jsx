import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Heart, Eye, EyeOff, UserCheck, Stethoscope, ShieldCheck, ChevronRight } from 'lucide-react';

const ROLE_OPTIONS = [
  { key: 'admin', label: 'Admin', icon: ShieldCheck, color: 'text-violet-600 bg-violet-50 border-violet-200', activeColor: 'bg-violet-600 text-white border-violet-600' },
  { key: 'doctor', label: 'Doctor', icon: Stethoscope, color: 'text-teal-600 bg-teal-50 border-teal-200', activeColor: 'bg-teal-600 text-white border-teal-600' },
  { key: 'patient', label: 'Patient', icon: UserCheck, color: 'text-primary-600 bg-primary-50 border-primary-200', activeColor: 'bg-primary-600 text-white border-primary-600' },
];

export default function LoginPage() {
  const { login, setPage } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [selectedRole, setSelectedRole] = useState('patient');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      login(selectedRole);
      setLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Heart className="w-7 h-7 text-white" fill="white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Welcome back</h1>
          <p className="text-slate-500 text-sm mt-1">Sign in to your MediCare Pro account</p>
        </div>

        <div className="card shadow-xl border-0">
          {/* Role Selector */}
          <div className="mb-6">
            <p className="label text-center mb-3 text-xs uppercase tracking-wider font-semibold text-slate-400">Sign in as</p>
            <div className="grid grid-cols-3 gap-2">
              {ROLE_OPTIONS.map(({ key, label, icon: Icon, color, activeColor }) => (
                <button
                  key={key}
                  onClick={() => setSelectedRole(key)}
                  className={`border rounded-xl py-3 px-2 flex flex-col items-center gap-1.5 transition-all duration-200 text-sm font-semibold ${selectedRole === key ? activeColor : color}`}
                >
                  <Icon className="w-5 h-5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input
                type="email"
                className="input"
                placeholder="you@medicarepro.in"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input pr-12"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded" />
                <span className="text-slate-600">Remember me</span>
              </label>
              <button type="button" className="text-primary-600 hover:underline font-medium">
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-3 text-base mt-2"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></span>
                  Signing in...
                </span>
              ) : (
                <>
                  Sign in as {ROLE_OPTIONS.find(r => r.key === selectedRole)?.label}
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-5">
            Don't have an account?{' '}
            <button onClick={() => setPage('register')} className="text-primary-600 font-semibold hover:underline">
              Create account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
