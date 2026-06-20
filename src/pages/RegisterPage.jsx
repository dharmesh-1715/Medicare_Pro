import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Heart, ChevronRight, UserCheck, Stethoscope } from 'lucide-react';

export default function RegisterPage() {
  const { setPage, register } = useApp();
  const [role, setRole] = useState('patient');
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirm: '',
    specialization: '', experience: '', clinic_address: '',
    phone: '', age: '', home_address: '',
    city: '', state: '', postal_code: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      return;
    }
    setError('');
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: role,
        city: form.city,
        state: form.state,
        postal_code: form.postal_code,
      };
      if (role === 'doctor') {
        payload.specialization = form.specialization;
        payload.experience = form.experience;
        payload.clinic_address = form.clinic_address;
      } else {
        payload.phone = form.phone;
        payload.age = parseInt(form.age, 10);
        payload.home_address = form.home_address;
      }
      
      await register(payload);
      setSubmitted(true);
    } catch (err) {
      let errMsg = err.message || 'Registration failed. Please try again.';
      if (errMsg.includes("failed on the 'min' tag") && errMsg.includes("Password")) {
        errMsg = "Password must be at least 6 characters long.";
      } else if (errMsg.includes("email is already registered") || errMsg.includes("duplicate key value")) {
        errMsg = "This email is already registered. Please sign in instead.";
      } else if (errMsg.includes("required")) {
        errMsg = "Please fill out all required fields.";
      }
      setError(errMsg);
    } finally {
      setLoading(false);
    }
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
      <div className="w-full max-w-lg animate-fade-in my-8">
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
                type="button"
                onClick={() => { setRole(key); setError(''); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${role === key ? 'bg-white shadow text-primary-700' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {error && (
            <div className="p-3 mb-4 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-100 rounded-xl">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Full Name</label>
                <input name="name" className="input" placeholder="John Doe" value={form.name} onChange={handleChange} required />
              </div>
              <div>
                <label className="label">Email address</label>
                <input name="email" type="email" className="input" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Phone</label>
                <input name="phone" className="input" placeholder="+1 555-0000" value={form.phone} onChange={handleChange} required={role === 'patient'} />
              </div>
              {role === 'patient' && (
                <div>
                  <label className="label">Age</label>
                  <input name="age" type="number" className="input" placeholder="30" value={form.age} onChange={handleChange} required />
                </div>
              )}
              {role === 'doctor' && (
                <div>
                  <label className="label">Experience (yrs)</label>
                  <input name="experience" className="input" placeholder="10 years" value={form.experience} onChange={handleChange} required />
                </div>
              )}
            </div>

            {role === 'doctor' && (
              <div>
                <label className="label">Specialization</label>
                <select name="specialization" className="input" value={form.specialization} onChange={handleChange} required>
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
              <label className="label">{role === 'doctor' ? 'Clinic Address' : 'Home Address'}</label>
              <input name={role === 'doctor' ? 'clinic_address' : 'home_address'} className="input" placeholder="123 Main St" value={role === 'doctor' ? form.clinic_address : form.home_address} onChange={handleChange} required />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label">City</label>
                <input name="city" className="input" placeholder="Mumbai" value={form.city} onChange={handleChange} required />
              </div>
              <div>
                <label className="label">State</label>
                <input name="state" className="input" placeholder="MH" value={form.state} onChange={handleChange} required />
              </div>
              <div>
                <label className="label">ZIP</label>
                <input name="postal_code" className="input" placeholder="400001" value={form.postal_code} onChange={handleChange} required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Password</label>
                <input name="password" type="password" className="input" placeholder="••••••••" value={form.password} onChange={handleChange} required />
              </div>
              <div>
                <label className="label">Confirm Password</label>
                <input name="confirm" type="password" className="input" placeholder="••••••••" value={form.confirm} onChange={handleChange} required />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base mt-2">
              {loading ? 'Creating Account...' : 'Create Account'} <ChevronRight className="w-5 h-5" />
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
