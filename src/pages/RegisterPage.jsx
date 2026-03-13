import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Heart, ChevronRight, UserCheck, Stethoscope } from 'lucide-react';

export default function RegisterPage() {
  const { setPage } = useApp();
  const [role, setRole] = useState('patient');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', specialization: '', phone: '', age: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-teal-50 flex items-center justify-center p-4">
        <div className="card text-center max-w-sm animate-fade-in shadow-xl border-0">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Registration Successful!</h2>
          <p className="text-slate-500 text-sm mb-6">Your account has been created. Please sign in to continue.</p>
          <button onClick={() => setPage('login')} className="btn-primary w-full justify-center">
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-4">
            <Heart className="w-7 h-7 text-white" fill="white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Create your account</h1>
          <p className="text-slate-500 text-sm mt-1">Join thousands on MediCare Pro</p>
        </div>

        <div className="card shadow-xl border-0">
          {/* Role toggle */}
          <div className="flex gap-2 mb-6 p-1 bg-slate-100 rounded-xl">
            {[
              { key: 'patient', label: 'Patient', icon: UserCheck },
              { key: 'doctor', label: 'Doctor', icon: Stethoscope },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setRole(key)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${role === key ? 'bg-white shadow text-primary-700' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input name="name" className="input" placeholder="John Doe" value={form.name} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">Email address</label>
              <input name="email" type="email" className="input" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Phone</label>
                <input name="phone" className="input" placeholder="+1 555-0000" value={form.phone} onChange={handleChange} />
              </div>
              <div>
                <label className="label">{role === 'doctor' ? 'Experience (yrs)' : 'Age'}</label>
                <input name="age" type="number" className="input" placeholder={role === 'doctor' ? '10' : '30'} value={form.age} onChange={handleChange} />
              </div>
            </div>
            {role === 'doctor' && (
              <div>
                <label className="label">Specialization</label>
                <select name="specialization" className="input" value={form.specialization} onChange={handleChange}>
                  <option value="">Select specialization</option>
                  <option>Cardiologist</option>
                  <option>Neurologist</option>
                  <option>Dermatologist</option>
                  <option>Orthopedic Surgeon</option>
                  <option>General Physician</option>
                  <option>Pediatrician</option>
                </select>
              </div>
            )}
            <div>
              <label className="label">Password</label>
              <input name="password" type="password" className="input" placeholder="••••••••" value={form.password} onChange={handleChange} required />
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <input name="confirm" type="password" className="input" placeholder="••••••••" value={form.confirm} onChange={handleChange} required />
            </div>

            <button type="submit" className="btn-primary w-full justify-center py-3 text-base mt-2">
              Create Account <ChevronRight className="w-5 h-5" />
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-5">
            Already have an account?{' '}
            <button onClick={() => setPage('login')} className="text-primary-600 font-semibold hover:underline">
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
