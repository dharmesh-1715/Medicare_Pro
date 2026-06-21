import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';
import {
  ShieldCheck, Users, Stethoscope, Trash2, Plus,
  Activity, TrendingUp, UserCheck, Calendar
} from 'lucide-react';

// ────────── Stat Card ──────────
function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className={`card card-hover ${color} border-0`}>
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 bg-white/30 backdrop-blur-sm rounded-xl flex items-center justify-center">
          <Icon className="w-6 h-6 text-white" />
        </div>
        <TrendingUp className="w-4 h-4 text-white/60" />
      </div>
      <p className="text-3xl font-extrabold text-white mb-1">{value}</p>
      <p className="text-sm font-medium text-white/80">{label}</p>
      {sub && <p className="text-xs text-white/60 mt-0.5">{sub}</p>}
    </div>
  );
}

// ────────── Add Doctor Modal ──────────
function AddDoctorModal({ onClose }) {
  const { addDoctor } = useApp();
  const [form, setForm] = useState({
    name: '', specialization: '', experience: '', email: '', password: '',
    clinic_address: '', city: '', state: '', postal_code: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await addDoctor({ ...form, role: 'doctor' });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to add doctor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="p-3 text-xs text-rose-700 bg-rose-50 rounded-xl">⚠️ {error}</div>}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Full Name</label>
          <input name="name" className="input" placeholder="Dr. Jane Smith" value={form.name} onChange={handleChange} required />
        </div>
        <div>
          <label className="label">Email</label>
          <input name="email" type="email" className="input" placeholder="dr@medicarepro.in" value={form.email} onChange={handleChange} required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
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
        <div>
          <label className="label">Experience</label>
          <input name="experience" className="input" placeholder="10 years" value={form.experience} onChange={handleChange} required />
        </div>
      </div>
      <div>
        <label className="label">Clinic Address</label>
        <input name="clinic_address" className="input" placeholder="123 Main St" value={form.clinic_address} onChange={handleChange} required />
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
      <div>
        <label className="label">Temporary Password</label>
        <input name="password" type="password" className="input" placeholder="••••••••" value={form.password} onChange={handleChange} required />
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
        {loading ? 'Saving...' : <><Plus className="w-4 h-4" /> Add Doctor</>}
      </button>
    </form>
  );
}

// ────────── Add Patient Modal ──────────
function AddPatientModal({ onClose }) {
  const { addPatient } = useApp();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', age: '',
    home_address: '', city: '', state: '', postal_code: '', password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await addPatient({
        ...form,
        age: parseInt(form.age, 10),
        role: 'patient'
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to add patient');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="p-3 text-xs text-rose-700 bg-rose-50 rounded-xl">⚠️ {error}</div>}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Full Name</label>
          <input name="name" className="input" placeholder="John Doe" value={form.name} onChange={handleChange} required />
        </div>
        <div>
          <label className="label">Email</label>
          <input name="email" type="email" className="input" placeholder="patient@example.com" value={form.email} onChange={handleChange} required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Phone</label>
          <input name="phone" className="input" placeholder="+1 555-0000" value={form.phone} onChange={handleChange} required />
        </div>
        <div>
          <label className="label">Age</label>
          <input name="age" type="number" className="input" placeholder="35" value={form.age} onChange={handleChange} required />
        </div>
      </div>
      <div>
        <label className="label">Home Address</label>
        <input name="home_address" className="input" placeholder="123 Main St" value={form.home_address} onChange={handleChange} required />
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
      <div>
        <label className="label">Temporary Password</label>
        <input name="password" type="password" className="input" placeholder="••••••••" value={form.password} onChange={handleChange} required />
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
        {loading ? 'Saving...' : <><Plus className="w-4 h-4" /> Add Patient</>}
      </button>
    </form>
  );
}

// ────────── Admin Dashboard ──────────
export default function AdminDashboard() {
  const { doctors, patients, appointments, removeDoctor, removePatient } = useApp();
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [showAddPatient, setShowAddPatient] = useState(false);

  const approvedAppts = appointments.filter(a => a.status === 'Approved').length;
  const pendingAppts = appointments.filter(a => a.status === 'Pending').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-600 to-primary-700 rounded-3xl p-6 sm:p-8 mb-8 relative overflow-hidden">
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-white/5 rounded-full translate-x-1/3 translate-y-1/2 blur-3xl"></div>
        <div className="relative flex items-center gap-4">
          <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/30">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <div>
            <p className="text-violet-200 text-sm font-medium">System Administration</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Admin Control Panel</h1>
            <p className="text-violet-100 text-sm mt-0.5">Manage all system users and monitor facility operations.</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Stethoscope} label="Total Doctors" value={doctors.length} color="bg-gradient-to-br from-primary-500 to-primary-600" sub="Active specialists" />
        <StatCard icon={Users} label="Total Patients" value={patients.length} color="bg-gradient-to-br from-teal-500 to-teal-600" sub="Registered users" />
        <StatCard icon={UserCheck} label="Approved Apts" value={approvedAppts} color="bg-gradient-to-br from-emerald-500 to-emerald-600" sub="This period" />
        <StatCard icon={Calendar} label="Pending Review" value={pendingAppts} color="bg-gradient-to-br from-amber-500 to-orange-500" sub="Awaiting action" />
      </div>

      {/* Doctors Table */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-primary-600" /> Doctor Management
          </h2>
          <button onClick={() => setShowAddDoctor(true)} className="btn-primary text-sm py-2">
            <Plus className="w-4 h-4" /> Add Doctor
          </button>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-100 shadow-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['Doctor', 'Specialization', 'Experience', 'Email', 'Patients', 'Rating', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 bg-white">
              {doctors.map(doc => (
                <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-teal-500 rounded-xl text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                        {doc.avatar}
                      </div>
                      <span className="font-semibold text-slate-800">{doc.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="badge bg-primary-50 text-primary-700">{doc.specialization}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{doc.experience}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{doc.email}</td>
                  <td className="px-4 py-3 text-slate-700 font-medium">{doc.patients}</td>
                  <td className="px-4 py-3">
                    <span className="text-amber-600 font-semibold">⭐ {doc.rating}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => removeDoctor(doc.id)} className="btn-danger py-1.5 px-2.5 text-xs">
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {doctors.length === 0 && (
            <div className="text-center py-8 text-slate-400">No doctors in the system.</div>
          )}
        </div>
      </section>

      {/* Patients Table */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-teal-600" /> Patient Management
          </h2>
          <button onClick={() => setShowAddPatient(true)} className="btn-primary text-sm py-2">
            <Plus className="w-4 h-4" /> Add Patient
          </button>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-100 shadow-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['Patient', 'Age', 'Email', 'Phone', 'Address', 'Joined', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 bg-white">
              {patients.map(pat => (
                <tr key={pat.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 bg-gradient-to-br from-teal-400 to-primary-400 rounded-xl text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                        {pat.name[0]}
                      </div>
                      <span className="font-semibold text-slate-800">{pat.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{pat.age}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{pat.email}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{pat.phone}</td>
                  <td className="px-4 py-3">
                    <span className="badge bg-slate-100 text-slate-700">{pat.address || 'Not provided'}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{pat.joined}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => removePatient(pat.id)} className="btn-danger py-1.5 px-2.5 text-xs">
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {patients.length === 0 && (
            <div className="text-center py-8 text-slate-400">No patients in the system.</div>
          )}
        </div>
      </section>

      {/* Recent Appointments Overview */}
      <section>
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-violet-600" /> Recent Appointments Overview
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-100 shadow-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['Patient', 'Doctor', 'Date', 'Time', 'Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 bg-white">
              {appointments.map(a => {
                const doc = doctors.find(d => d.id === a.doctorId);
                return (
                  <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-800">{a.patientName}</td>
                    <td className="px-4 py-3 text-slate-600">{doc?.name || 'Unknown'}</td>
                    <td className="px-4 py-3 text-slate-600">{a.date}</td>
                    <td className="px-4 py-3 text-slate-600">{a.time}</td>
                    <td className="px-4 py-3">
                      <span className={`badge badge-${a.status.toLowerCase()}`}>{a.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {showAddDoctor && (
        <Modal title="Add New Doctor" onClose={() => setShowAddDoctor(false)}>
          <AddDoctorModal onClose={() => setShowAddDoctor(false)} />
        </Modal>
      )}
      {showAddPatient && (
        <Modal title="Add New Patient" onClose={() => setShowAddPatient(false)}>
          <AddPatientModal onClose={() => setShowAddPatient(false)} />
        </Modal>
      )}
    </div>
  );
}
