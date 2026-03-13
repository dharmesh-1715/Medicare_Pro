import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';
import ChatbotWidget from '../components/ChatbotWidget';
import {
  Stethoscope, CheckCircle, XCircle, Users, Plus, Trash2,
  Clock, Calendar, AlertCircle, User, Activity
} from 'lucide-react';

// ────────── Appointment Queue ──────────
function AppointmentQueue() {
  const { appointments, updateAppointmentStatus, currentUser, doctors, patients } = useApp();

  // Show appointments for this doctor
  const doctorAppts = appointments.filter(a => a.doctorId === currentUser.id);

  const pendingCount = doctorAppts.filter(a => a.status === 'Pending').length;
  const approvedCount = doctorAppts.filter(a => a.status === 'Approved').length;

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-teal-600" /> Appointment Queue
        </h2>
        <div className="flex gap-2">
          <span className="badge bg-amber-100 text-amber-700">{pendingCount} pending</span>
          <span className="badge badge-approved">{approvedCount} approved</span>
        </div>
      </div>

      {doctorAppts.length === 0 ? (
        <div className="card text-center py-12 text-slate-400">
          <Calendar className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p>No appointments yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-100 shadow-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Patient</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date & Time</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 bg-white">
              {doctorAppts.map(appt => (
                <tr key={appt.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-teal-400 rounded-lg text-white text-xs font-bold flex items-center justify-center">
                        {appt.patientName[0]}
                      </div>
                      <span className="font-medium text-slate-800">{appt.patientName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <div>{appt.date}</div>
                    <div className="text-xs text-slate-400">{appt.time}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-500 max-w-xs truncate">{appt.description}</td>
                  <td className="px-4 py-3">
                    <span className={`badge badge-${appt.status.toLowerCase()}`}>
                      {appt.status === 'Pending' && <Clock className="w-3 h-3" />}
                      {appt.status === 'Approved' && <CheckCircle className="w-3 h-3" />}
                      {appt.status === 'Declined' && <XCircle className="w-3 h-3" />}
                      {appt.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {appt.status === 'Pending' ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateAppointmentStatus(appt.id, 'Approved')}
                          className="btn-success"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => updateAppointmentStatus(appt.id, 'Declined')}
                          className="btn-danger"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Decline
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

// ────────── Add Nurse Modal ──────────
function AddNurseModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: '', shift: '', ward: '', email: '', phone: '', status: 'On Duty' });
  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(form);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="label">Full Name</label>
          <input name="name" className="input" placeholder="Nurse Jane Smith" value={form.name} onChange={handleChange} required />
        </div>
        <div>
          <label className="label">Shift</label>
          <select name="shift" className="input" value={form.shift} onChange={handleChange} required>
            <option value="">Select shift</option>
            <option>Morning (7am–3pm)</option>
            <option>Afternoon (3pm–11pm)</option>
            <option>Night (11pm–7am)</option>
          </select>
        </div>
        <div>
          <label className="label">Ward / Department</label>
          <input name="ward" className="input" placeholder="Cardiology" value={form.ward} onChange={handleChange} required />
        </div>
        <div>
          <label className="label">Email</label>
          <input name="email" type="email" className="input" placeholder="nurse@medicarepro.in" value={form.email} onChange={handleChange} />
        </div>
        <div>
          <label className="label">Phone</label>
          <input name="phone" className="input" placeholder="+1 555-0000" value={form.phone} onChange={handleChange} />
        </div>
        <div className="col-span-2">
          <label className="label">Status</label>
          <div className="flex gap-3">
            {['On Duty', 'Off Duty'].map(s => (
              <button key={s} type="button"
                onClick={() => setForm(f => ({ ...f, status: s }))}
                className={`flex-1 py-2.5 rounded-xl border text-sm font-semibold transition-all ${form.status === s ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-600 border-slate-200 hover:border-teal-300'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
      <button type="submit" className="btn-primary w-full justify-center py-3 mt-2">
        <Plus className="w-4 h-4" /> Add Caregiver
      </button>
    </form>
  );
}

// ────────── Nurse Management ──────────
function NurseManagement() {
  const { nurses, addNurse, removeNurse } = useApp();
  const [showAdd, setShowAdd] = useState(false);

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Users className="w-5 h-5 text-teal-600" /> Nurses & Caregivers
        </h2>
        <button onClick={() => setShowAdd(true)} className="btn-primary text-sm py-2">
          <Plus className="w-4 h-4" /> Add Caregiver
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-100 shadow-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Nurse</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Shift</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Ward</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 bg-white">
            {nurses.map(n => (
              <tr key={n.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-gradient-to-br from-teal-400 to-primary-400 rounded-lg text-white text-xs font-bold flex items-center justify-center">
                      {n.name.split(' ').find(w => w !== 'Nurse')?.[0] || 'N'}
                    </div>
                    <span className="font-medium text-slate-800">{n.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600 text-xs">{n.shift}</td>
                <td className="px-4 py-3 text-slate-600">{n.ward}</td>
                <td className="px-4 py-3 text-slate-500 text-xs">
                  <div>{n.email}</div>
                  <div>{n.phone}</div>
                </td>
                <td className="px-4 py-3">
                  <span className={`badge ${n.status === 'On Duty' ? 'badge-approved' : 'bg-slate-100 text-slate-500'}`}>
                    {n.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => removeNurse(n.id)}
                    className="btn-danger py-1.5 px-2.5 text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <Modal title="Add New Caregiver" onClose={() => setShowAdd(false)}>
          <AddNurseModal onClose={() => setShowAdd(false)} onAdd={addNurse} />
        </Modal>
      )}
    </section>
  );
}

// ────────── Doctor Dashboard ──────────
export default function DoctorDashboard() {
  const { currentUser, appointments } = useApp();
  const myAppts = appointments.filter(a => a.doctorId === currentUser.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Banner */}
      <div className="bg-gradient-to-r from-teal-600 to-primary-600 rounded-3xl p-6 sm:p-8 mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full translate-x-1/3 -translate-y-1/3 blur-2xl"></div>
        <div className="relative">
          <div className="flex items-center gap-1.5 mb-1">
            <Stethoscope className="w-4 h-4 text-teal-200" />
            <p className="text-teal-200 text-sm font-medium">Clinical Dashboard</p>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-1">{currentUser.name}</h1>
          <p className="text-teal-100 text-sm">{currentUser.specialization || 'Specialist'}</p>
          <div className="mt-5 grid grid-cols-3 gap-3 max-w-sm">
            {[
              { label: 'Total', value: myAppts.length, icon: Calendar },
              { label: 'Pending', value: myAppts.filter(a => a.status === 'Pending').length, icon: AlertCircle },
              { label: 'Approved', value: myAppts.filter(a => a.status === 'Approved').length, icon: CheckCircle },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="text-xs text-teal-200">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AppointmentQueue />
      <NurseManagement />
      <ChatbotWidget theme="doctor" />
    </div>
  );
}
