import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';
import ChatbotWidget from '../components/ChatbotWidget';
import {
  Stethoscope, CheckCircle, XCircle, Users, Plus, Trash2,
  Clock, Calendar, AlertCircle, User, Activity, Edit3, Link
} from 'lucide-react';

// ────────── Allocate Nurse Modal ──────────
function AllocateNurseModal({ patientId, patientName, onClose }) {
  const { nurses, allocateNurse } = useApp();
  const [selectedNurse, setSelectedNurse] = useState('');
  const [loading, setLoading] = useState(false);
  const availableNurses = nurses.filter(n => !n.assignedPatientId || n.assignedPatientId === patientId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await allocateNurse(patientId, selectedNurse ? parseInt(selectedNurse, 10) : null);
      onClose();
    } catch (err) {
      alert("Failed to allocate nurse");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-slate-500 mb-2">Assign a nurse to <strong>{patientName}</strong></p>
      <div>
        <label className="label">Select Caregiver</label>
        <select className="input" value={selectedNurse} onChange={e => setSelectedNurse(e.target.value)}>
          <option value="">-- No Nurse Assigned --</option>
          {availableNurses.map(n => (
            <option key={n.id} value={n.id}>{n.name} ({n.status})</option>
          ))}
        </select>
        {availableNurses.length === 0 && (
          <p className="text-xs text-amber-600 mt-1.5">No free nurses are available right now.</p>
        )}
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
        {loading ? 'Saving...' : 'Confirm Allocation'}
      </button>
    </form>
  );
}

// ────────── Edit Nurse Modal ──────────
function EditNurseModal({ nurse, onClose }) {
  const { updateNurse } = useApp();
  const [form, setForm] = useState({ 
    name: nurse.name, shift: nurse.shift, ward: nurse.ward, email: nurse.email, phone: nurse.phone, status: nurse.status 
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateNurse(nurse.id, form);
      onClose();
    } catch (err) {
      alert("Failed to update nurse");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="label">Full Name</label>
          <input name="name" className="input" value={form.name} onChange={handleChange} required />
        </div>
        <div>
          <label className="label">Shift</label>
          <select name="shift" className="input" value={form.shift} onChange={handleChange} required>
            <option>Morning (7am–3pm)</option>
            <option>Afternoon (3pm–11pm)</option>
            <option>Night (11pm–7am)</option>
          </select>
        </div>
        <div>
          <label className="label">Ward / Department</label>
          <input name="ward" className="input" value={form.ward} onChange={handleChange} required />
        </div>
        <div>
          <label className="label">Email</label>
          <input name="email" type="email" className="input" value={form.email} onChange={handleChange} />
        </div>
        <div>
          <label className="label">Phone</label>
          <input name="phone" className="input" value={form.phone} onChange={handleChange} />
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
      <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2">
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
}

// ────────── Edit Doctor Profile Modal ──────────
function EditDoctorProfileModal({ doctor, onClose }) {
  const { updateDoctorProfile } = useApp();
  const [form, setForm] = useState({
    name: doctor.name || '',
    specialization: doctor.specialization || '',
    experience: doctor.experience || '',
    clinic_address: doctor.clinic_address || '',
    city: doctor.city || '',
    state: doctor.state || '',
    postal_code: doctor.postalCode || doctor.postal_code || ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = Object.fromEntries(Object.entries(form).filter(([, value]) => value !== '' && value !== null && value !== undefined));
      await updateDoctorProfile(payload);
      onClose();
    } catch (err) {
      alert("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div><label className="label">Full Name</label><input name="name" className="input" value={form.name} onChange={handleChange} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Specialization</label>
          <select name="specialization" className="input" value={form.specialization} onChange={handleChange}>
            <option value="">Keep current</option>
            <option>Cardiologist</option><option>Neurologist</option><option>Dermatologist</option>
            <option>Orthopedic Surgeon</option><option>General Physician</option><option>Pediatrician</option>
          </select>
        </div>
        <div><label className="label">Experience</label><input name="experience" className="input" value={form.experience} onChange={handleChange} /></div>
      </div>
      <div><label className="label">Clinic Address</label><input name="clinic_address" className="input" value={form.clinic_address} onChange={handleChange} /></div>
      <div className="grid grid-cols-3 gap-3">
        <div><label className="label">City</label><input name="city" className="input" value={form.city} onChange={handleChange} /></div>
        <div><label className="label">State</label><input name="state" className="input" value={form.state} onChange={handleChange} /></div>
        <div><label className="label">ZIP</label><input name="postal_code" className="input" value={form.postal_code} onChange={handleChange} /></div>
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full justify-center">{loading ? 'Saving...' : 'Save Profile'}</button>
    </form>
  );
}


// ────────── Appointment Queue ──────────
function AppointmentQueue() {
  const { appointments, updateAppointmentStatus, currentUser } = useApp();
  const [viewAll, setViewAll] = useState(false);
  const [allocatingNurse, setAllocatingNurse] = useState(null); // {patientId, patientName}

  const doctorAppts = appointments.filter(a => a.doctorId === currentUser.id);
  const pendingCount = doctorAppts.filter(a => a.status === 'Pending').length;
  const approvedCount = doctorAppts.filter(a => a.status === 'Approved').length;
  
  const displayedAppts = viewAll ? doctorAppts : doctorAppts.slice(0, 4);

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
              {displayedAppts.map(appt => (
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
                      {appt.status === 'Completed' && <CheckCircle className="w-3 h-3" />}
                      {appt.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 items-center">
                      {appt.status === 'Pending' && (
                        <>
                          <button onClick={() => updateAppointmentStatus(appt.id, 'Approved')} className="btn-success">
                            <CheckCircle className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button onClick={() => updateAppointmentStatus(appt.id, 'Declined')} className="btn-danger">
                            <XCircle className="w-3.5 h-3.5" /> Decline
                          </button>
                        </>
                      )}
                      {appt.status === 'Approved' && (
                        <>
                          <button onClick={() => setAllocatingNurse({patientId: appt.patientId, patientName: appt.patientName})} className="btn-secondary py-1.5 px-2.5 text-xs">
                            <Link className="w-3.5 h-3.5" /> Assign Nurse
                          </button>
                          <button onClick={() => updateAppointmentStatus(appt.id, 'Completed')} className="btn-success py-1.5 px-2.5 text-xs">
                            <CheckCircle className="w-3.5 h-3.5" /> Complete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {doctorAppts.length > 4 && (
            <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
              <button onClick={() => setViewAll(!viewAll)} className="text-sm font-semibold text-primary-600 hover:underline">
                {viewAll ? 'Show Less' : `View All ${doctorAppts.length} Appointments`}
              </button>
            </div>
          )}
        </div>
      )}

      {allocatingNurse && (
        <Modal title="Allocate Nurse" onClose={() => setAllocatingNurse(null)}>
          <AllocateNurseModal 
            patientId={allocatingNurse.patientId} 
            patientName={allocatingNurse.patientName} 
            onClose={() => setAllocatingNurse(null)} 
          />
        </Modal>
      )}
    </section>
  );
}

// ────────── Add Nurse Modal ──────────
function AddNurseModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: '', shift: 'Morning (7am–3pm)', ward: '', email: '', phone: '', status: 'On Duty' });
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
  const [editingNurse, setEditingNurse] = useState(null);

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
                    <div>
                      <span className="font-medium text-slate-800 block">{n.name}</span>
                      <span className="text-xs text-slate-500">{n.email}</span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600 text-xs">{n.shift}</td>
                <td className="px-4 py-3 text-slate-600">{n.ward}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${n.assignedPatientId ? 'bg-sky-100 text-sky-700' : n.status === 'On Duty' ? 'badge-approved' : 'bg-slate-100 text-slate-500'}`}>
                    {n.assignedPatientId ? `Allocated to ${n.assignedPatientName || 'patient'}` : 'Free'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => setEditingNurse(n)} className="p-1.5 text-slate-400 hover:text-teal-600 rounded-md hover:bg-teal-50 transition-colors">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => removeNurse(n.id)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {nurses.length === 0 && <div className="text-center py-6 text-slate-500">No nurses assigned.</div>}
      </div>

      {showAdd && (
        <Modal title="Add New Caregiver" onClose={() => setShowAdd(false)}>
          <AddNurseModal onClose={() => setShowAdd(false)} onAdd={addNurse} />
        </Modal>
      )}

      {editingNurse && (
        <Modal title="Edit Caregiver" onClose={() => setEditingNurse(null)}>
          <EditNurseModal nurse={editingNurse} onClose={() => setEditingNurse(null)} />
        </Modal>
      )}
    </section>
  );
}

// ────────── Doctor Dashboard ──────────
export default function DoctorDashboard() {
  const { currentUser, appointments } = useApp();
  const [editingProfile, setEditingProfile] = useState(false);
  const myAppts = appointments.filter(a => a.doctorId === currentUser.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Banner */}
      <div className="bg-gradient-to-r from-teal-600 to-primary-600 rounded-3xl p-6 sm:p-8 mb-8 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full translate-x-1/3 -translate-y-1/3 blur-2xl"></div>
        <div className="relative z-10 mb-6 md:mb-0">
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
        <div className="relative z-10">
          <button onClick={() => setEditingProfile(true)} className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg border border-white/30 transition-colors flex items-center gap-2 text-sm font-semibold shadow-sm">
            <Edit3 className="w-4 h-4" /> Edit Profile
          </button>
        </div>
      </div>

      <AppointmentQueue />
      <NurseManagement />
      <ChatbotWidget theme="doctor" />

      {editingProfile && (
        <Modal title="Edit Profile" onClose={() => setEditingProfile(false)}>
          <EditDoctorProfileModal doctor={currentUser} onClose={() => setEditingProfile(false)} />
        </Modal>
      )}
    </div>
  );
}
