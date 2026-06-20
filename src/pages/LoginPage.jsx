import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Heart, Eye, EyeOff, UserCheck, Stethoscope, ShieldCheck, ChevronRight, KeyRound } from 'lucide-react';
import { api } from '../utils/api';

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
  const [error, setError] = useState('');

  // Forgot Password State
  const [showForgot, setShowForgot] = useState(false);
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPass, setForgotNewPass] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password, selectedRole);
    } catch (err) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotLoading(true);
    try {
      if (forgotStep === 1) {
        await api.forgotPassword(forgotEmail);
        setForgotStep(2);
      } else if (forgotStep === 2) {
        await api.verifyOtp(forgotEmail, forgotOtp);
        setForgotStep(3);
      } else if (forgotStep === 3) {
        await api.resetPassword(forgotEmail, forgotOtp, forgotNewPass);
        setShowForgot(false);
        setForgotStep(1);
        setForgotEmail('');
        setForgotOtp('');
        setForgotNewPass('');
        setError('Password reset successfully. Please sign in with your new password.');
      }
    } catch (err) {
      setForgotError(err.message || 'Action failed.');
    } finally {
      setForgotLoading(false);
    }
  };

  if (showForgot) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-teal-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md animate-fade-in card shadow-xl border-0">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <KeyRound className="w-6 h-6 text-amber-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Reset Password</h2>
            <p className="text-sm text-slate-500 mt-1">
              {forgotStep === 1 && "Enter your email to receive an OTP."}
              {forgotStep === 2 && "Enter the 6-digit OTP sent to your email."}
              {forgotStep === 3 && "Enter your new secure password."}
            </p>
          </div>

          {forgotError && (
            <div className="p-3 mb-4 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-100 rounded-xl">
              ⚠️ {forgotError}
            </div>
          )}

          <form onSubmit={handleForgotSubmit} className="space-y-4">
            {forgotStep >= 1 && (
              <div>
                <label className="label">Email address</label>
                <input type="email" className="input" disabled={forgotStep > 1} required value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} />
              </div>
            )}
            {forgotStep >= 2 && (
              <div>
                <label className="label">6-Digit OTP</label>
                <input type="text" maxLength={6} className="input text-center tracking-widest text-lg font-mono" disabled={forgotStep > 2} required value={forgotOtp} onChange={e => setForgotOtp(e.target.value)} />
              </div>
            )}
            {forgotStep === 3 && (
              <div>
                <label className="label">New Password</label>
                <input type="password" minLength={6} className="input" required value={forgotNewPass} onChange={e => setForgotNewPass(e.target.value)} />
              </div>
            )}
            <button type="submit" disabled={forgotLoading} className="btn-primary w-full justify-center py-3">
              {forgotLoading ? 'Processing...' : (forgotStep === 1 ? 'Send OTP' : forgotStep === 2 ? 'Verify OTP' : 'Reset Password')}
            </button>
            <button type="button" onClick={() => { setShowForgot(false); setForgotStep(1); }} className="w-full text-center text-sm font-medium text-slate-500 hover:text-slate-700">
              Cancel
            </button>
          </form>
        </div>
      </div>
    );
  }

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
                  type="button"
                  onClick={() => setSelectedRole(key)}
                  className={`border rounded-xl py-3 px-2 flex flex-col items-center gap-1.5 transition-all duration-200 text-sm font-semibold ${selectedRole === key ? activeColor : color}`}
                >
                  <Icon className="w-5 h-5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className={`p-3 mb-4 text-xs font-semibold rounded-xl border ${error.includes('successfully') ? 'text-emerald-700 bg-emerald-50 border-emerald-100' : 'text-rose-700 bg-rose-50 border-rose-100'}`}>
              {error.includes('successfully') ? '✅' : '⚠️'} {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input
                type="email"
                className="input"
                placeholder="you@medicarepro.in"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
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
                  required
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
              <button type="button" onClick={() => setShowForgot(true)} className="text-primary-600 hover:underline font-medium">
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
