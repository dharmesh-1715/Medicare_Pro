import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Heart, Shield, Activity, Users, Star, ChevronRight, Phone, Mail, MapPin,
  Stethoscope, Brain, Bone, Smile
} from 'lucide-react';

const FEATURES = [
  { icon: Stethoscope, title: 'Expert Specialists', desc: 'Access to board-certified doctors across 20+ specializations.', color: 'text-primary-600 bg-primary-50' },
  { icon: Shield, title: 'Secure & Private', desc: 'DPDP Act-compliant data handling ensuring your health records are always safe and private.', color: 'text-teal-600 bg-teal-50' },
  { icon: Activity, title: '24/7 Monitoring', desc: 'Round-the-clock patient care and emergency response systems.', color: 'text-violet-600 bg-violet-50' },
  { icon: Users, title: 'Collaborative Care', desc: 'Seamless coordination between doctors, nurses, and administration.', color: 'text-rose-600 bg-rose-50' },
];

const STATS = [
  { value: '15,000+', label: 'Patients Served' },
  { value: '120+', label: 'Specialist Doctors' },
  { value: '98.5%', label: 'Satisfaction Rate' },
  { value: '25 yrs', label: 'Of Excellence' },
];

const SPECIALTIES = [
  { icon: Heart, name: 'Cardiology', color: 'text-rose-500 bg-rose-50' },
  { icon: Brain, name: 'Neurology', color: 'text-violet-500 bg-violet-50' },
  { icon: Bone, name: 'Orthopedics', color: 'text-amber-500 bg-amber-50' },
  { icon: Smile, name: 'Dermatology', color: 'text-teal-500 bg-teal-50' },
];

export default function HomePage() {
  const { setPage } = useApp();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-950 via-primary-800 to-teal-700 text-white">
        {/* Decorative circles */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-teal-400/10 rounded-full translate-y-1/2 blur-3xl"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <div className="animate-fade-in">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm text-white/90 mb-6">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse-soft"></span>
                Now accepting new patients
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
                Premium Healthcare,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-primary-300">
                  Reimagined
                </span>
              </h1>
              <p className="text-lg text-white/75 max-w-lg mb-8 leading-relaxed">
                Experience world-class medical care with seamless appointment booking, expert specialists, and a compassionate care team — all in one platform.
              </p>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => setPage('register')} className="btn-primary bg-white text-primary-700 hover:bg-primary-50 text-base py-3 px-6 shadow-xl">
                  Get Started Free
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button onClick={() => setPage('login')} className="flex items-center gap-2 text-white/90 hover:text-white font-semibold py-3 px-4 rounded-xl border border-white/20 hover:bg-white/10 transition-all text-base">
                  Sign In
                </button>
              </div>

              {/* Stats */}
              <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {STATS.map((s, i) => (
                  <div key={i} className="text-center p-3 bg-white/10 rounded-xl border border-white/10">
                    <p className="text-xl font-bold text-white">{s.value}</p>
                    <p className="text-xs text-white/60 mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right – Illustration Card */}
            <div className="relative animate-fade-in hidden lg:block">
              <div className="relative bg-white/10 backdrop-blur-sm rounded-3xl border border-white/20 p-6 shadow-2xl">
                {/* Mock appointment card */}
                <div className="bg-white rounded-2xl p-5 shadow-xl mb-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-teal-500 rounded-xl flex items-center justify-center text-white font-bold text-lg">AK</div>
                    <div>
                      <p className="font-bold text-slate-800">Dr. Ananya Krishnan</p>
                      <p className="text-sm text-slate-500">Cardiologist • ⭐ 4.9</p>
                    </div>
                    <span className="ml-auto badge badge-approved">Available</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {['9:00 AM', '10:30 AM', '2:00 PM', '4:00 PM'].map(slot => (
                      <div key={slot} className="text-center py-2 rounded-xl bg-primary-50 text-primary-700 text-sm font-medium border border-primary-100">
                        {slot}
                      </div>
                    ))}
                  </div>
                  <button className="btn-primary w-full mt-4 justify-center text-sm">Book Appointment</button>
                </div>

                {/* Upcoming */}
                <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <p className="text-xs font-semibold text-white/70 uppercase tracking-wider mb-3">Upcoming Appointments</p>
                  {[
                    { name: 'Priya Nair', time: 'Today 9:00 AM', color: 'bg-primary-400' },
                    { name: 'Rahul Gupta', time: 'Tomorrow 11 AM', color: 'bg-teal-400' },
                  ].map((a, i) => (
                    <div key={i} className="flex items-center gap-3 py-2.5 border-b border-white/10 last:border-0">
                      <div className={`w-7 h-7 ${a.color} rounded-lg flex items-center justify-center text-white text-xs font-bold`}>
                        {a.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{a.name}</p>
                        <p className="text-xs text-white/60">{a.time}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Floating badge */}
                <div className="absolute -top-4 -right-4 bg-emerald-500 text-white rounded-2xl px-4 py-2 shadow-lg text-sm font-semibold flex items-center gap-2">
                  <Star className="w-4 h-4" fill="white" /> Top Rated
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specialties */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-800 mb-3">Our Specializations</h2>
            <p className="text-slate-500 max-w-xl mx-auto">From preventive care to complex surgeries, our board-certified specialists are here for you.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {SPECIALTIES.map((sp, i) => (
              <div key={i} className="card card-hover flex flex-col items-center text-center py-8 cursor-pointer group">
                <div className={`w-14 h-14 ${sp.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <sp.icon className="w-7 h-7" />
                </div>
                <p className="font-semibold text-slate-700">{sp.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-800 mb-3">Why Choose MediCare Pro?</h2>
            <p className="text-slate-500 max-w-xl mx-auto">We combine cutting-edge technology with compassionate care to deliver exceptional healthcare experiences.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((f, i) => (
              <div key={i} className="card card-hover">
                <div className={`w-12 h-12 ${f.color} rounded-xl flex items-center justify-center mb-4`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-800 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-primary-600 to-teal-600">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to take control of your health?</h2>
          <p className="text-white/80 text-lg mb-8">Join thousands of patients who trust MediCare Pro for their healthcare journey.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button onClick={() => setPage('register')} className="btn-primary bg-white text-primary-700 hover:bg-slate-50 text-base py-3 px-8">
              Create Free Account
            </button>
            <button onClick={() => setPage('login')} className="text-white border border-white/30 hover:bg-white/10 font-semibold py-3 px-8 rounded-xl transition-all text-base">
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-teal-500 rounded-lg flex items-center justify-center">
                <Heart className="w-4 h-4 text-white" fill="white" />
              </div>
              <span className="font-bold text-white">MediCare Pro</span>
            </div>
            <div className="flex flex-wrap gap-6 text-sm">
              <span className="flex items-center gap-1.5"><Phone className="w-4 h-4" /> +91 98000-12345</span>
              <span className="flex items-center gap-1.5"><Mail className="w-4 h-4" /> hello@medicarepro.in</span>
              <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> 12 Healing Road, Shivajinagar, Pune, Maharashtra</span>
            </div>
            <p className="text-xs">© 2026 MediCare Pro. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
