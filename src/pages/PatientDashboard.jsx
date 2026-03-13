import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';
import ChatbotWidget from '../components/ChatbotWidget';
import {
  Search, Star, Clock, CalendarDays, User, Upload, CheckCircle,
  FileText, Calendar, Stethoscope, Activity, ChevronRight, X, Plus
} from 'lucide-react';

// ────────── Book Appointment Modal ──────────
function BookingModal({ doctor, onClose }) {
  const { addAppointment, currentUser } = useApp();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [desc, setDesc] = useState('');
  const [booked, setBooked] = useState(false);

  const handleBook = (e) => {
    e.preventDefault();
    addAppointment({
      patientName: currentUser.name,
      patientId: currentUser.id,
      doctorId: doctor.id,
      date, time, description: desc, status: 'Pending',
    });
    setBooked(true);
  };

  if (booked) {
    return (
      <div className="text-center py-6">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-9 h-9 text-emerald-500" />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-1">Appointment Requested!</h3>
        <p className="text-slate-500 text-sm mb-1">Your appointment with <strong>{doctor.name}</strong></p>
        <p className="text-slate-500 text-sm mb-5">is pending approval. You'll be notified shortly.</p>
        <button onClick={onClose} className="btn-primary mx-auto justify-center">Done</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleBook} className="space-y-5">
      {/* Doctor info */}
      <div className="flex items-center gap-3 p-4 bg-primary-50 rounded-xl border border-primary-100">
        <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-teal-500 rounded-xl text-white font-bold text-lg flex items-center justify-center flex-shrink-0">
          {doctor.avatar}
        </div>
        <div>
          <p className="font-bold text-slate-800">{doctor.name}</p>
          <p className="text-sm text-slate-500">{doctor.specialization}</p>
        </div>
        <div className="ml-auto text-right">
          <span className="flex items-center gap-1 text-amber-500 text-sm font-semibold">
            <Star className="w-4 h-4" fill="currentColor" /> {doctor.rating}
          </span>
        </div>
      </div>

      {/* Date */}
      <div>
        <label className="label flex items-center gap-1.5"><CalendarDays className="w-4 h-4" /> Select Date</label>
        <input
          type="date"
          className="input"
          value={date}
          onChange={e => setDate(e.target.value)}
          min={new Date().toISOString().split('T')[0]}
          required
        />
      </div>

      {/* Time slots */}
      <div>
        <label className="label flex items-center gap-1.5"><Clock className="w-4 h-4" /> Available Time Slots</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {doctor.availableSlots.map(slot => (
            <button
              key={slot}
              type="button"
              onClick={() => setTime(slot)}
              className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                time === slot
                  ? 'bg-primary-600 text-white border-primary-600 shadow-md'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-primary-300 hover:bg-primary-50'
              }`}
            >
              {slot}
            </button>
          ))}
        </div>
        {!time && <p className="text-xs text-amber-600 mt-1.5">Please select a time slot.</p>}
      </div>

      {/* Description */}
      <div>
        <label className="label flex items-center gap-1.5"><FileText className="w-4 h-4" /> Describe your symptoms</label>
        <textarea
          className="input resize-none"
          rows={3}
          placeholder="e.g. I've been experiencing chest pain for the past 2 days..."
          value={desc}
          onChange={e => setDesc(e.target.value)}
          required
        />
      </div>

      <button
        type="submit"
        disabled={!time}
        className="btn-primary w-full justify-center py-3 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Confirm Appointment
      </button>
    </form>
  );
}

// ────────── Doctor Card ──────────
function DoctorCard({ doctor, onBook }) {
  return (
    <div className="card card-hover flex flex-col">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-teal-500 rounded-2xl text-white font-bold text-xl flex items-center justify-center flex-shrink-0 shadow-sm">
          {doctor.avatar}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-slate-800 truncate">{doctor.name}</p>
          <p className="text-sm text-teal-600 font-medium">{doctor.specialization}</p>
          <div className="flex items-center gap-1 text-amber-500 text-xs mt-0.5 font-semibold">
            <Star className="w-3.5 h-3.5" fill="currentColor" /> {doctor.rating} • {doctor.experience}
          </div>
        </div>
      </div>

      <div className="flex-1">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
          <User className="w-3.5 h-3.5" />
          <span>{doctor.patients}+ patients</span>
          <span className="ml-auto badge badge-approved">Available</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 mb-4">
          {doctor.availableSlots.slice(0, 4).map(s => (
            <div key={s} className="py-1.5 text-center text-xs font-medium text-primary-700 bg-primary-50 rounded-lg border border-primary-100">
              {s}
            </div>
          ))}
        </div>
      </div>

      <button onClick={() => onBook(doctor)} className="btn-primary w-full justify-center text-sm">
        Book Appointment <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

// ────────── Document Upload ──────────
function DocumentUpload() {
  const [dragOver, setDragOver] = useState(false);
  const [files, setFiles] = useState([]);
  const [uploadedFile, setUploadedFile] = useState(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) {
      setUploadedFile(f.name);
      setFiles(prev => [...prev, { name: f.name, size: (f.size / 1024).toFixed(1) + ' KB', date: new Date().toLocaleDateString() }]);
    }
  };

  return (
    <div className="mt-8">
      <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Upload className="w-5 h-5 text-primary-600" /> Medical Documents
      </h2>
      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <div
            className={`drop-zone ${dragOver ? 'active' : ''}`}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-input').click()}
          >
            <input id="file-input" type="file" className="hidden" onChange={e => {
              const f = e.target.files[0];
              if (f) {
                setUploadedFile(f.name);
                setFiles(prev => [...prev, { name: f.name, size: (f.size / 1024).toFixed(1) + ' KB', date: new Date().toLocaleDateString() }]);
              }
            }} />
            {uploadedFile ? (
              <div className="flex flex-col items-center gap-2">
                <CheckCircle className="w-12 h-12 text-emerald-500" />
                <p className="font-semibold text-emerald-700">Upload successful!</p>
                <p className="text-sm text-slate-500 truncate max-w-xs">{uploadedFile}</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Upload className="w-10 h-10 text-slate-300" />
                <p className="font-semibold text-slate-600">Drop file here or click to browse</p>
                <p className="text-xs text-slate-400">PDF, JPG, PNG up to 20MB</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-600 mb-3">Recent Documents</h3>
          {files.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              No documents uploaded yet.
            </div>
          ) : (
            <div className="space-y-2">
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="w-9 h-9 bg-rose-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-rose-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{f.name}</p>
                    <p className="text-xs text-slate-400">{f.size} • {f.date}</p>
                  </div>
                  <span className="badge badge-approved">Uploaded</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ────────── Main Patient Dashboard ──────────
export default function PatientDashboard() {
  const { currentUser, doctors, appointments } = useApp();
  const [search, setSearch] = useState('');
  const [bookingDoctor, setBookingDoctor] = useState(null);

  const filtered = doctors.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.specialization.toLowerCase().includes(search.toLowerCase())
  );

  const myAppointments = appointments.filter(a => a.patientId === currentUser.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary-600 to-teal-600 rounded-3xl p-6 sm:p-8 mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full translate-x-1/3 -translate-y-1/3 blur-2xl"></div>
        <div className="relative">
          <p className="text-primary-200 text-sm font-medium mb-1">Good day 👋</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">{currentUser.name}</h1>
          <p className="text-primary-100 text-sm">You have {myAppointments.filter(a => a.status === 'Pending').length} pending appointment(s) awaiting approval.</p>
          <div className="mt-5 grid grid-cols-3 gap-3 max-w-sm">
            {[
              { label: 'Total Appts', value: myAppointments.length, icon: Calendar },
              { label: 'Approved', value: myAppointments.filter(a => a.status === 'Approved').length, icon: CheckCircle },
              { label: 'Pending', value: myAppointments.filter(a => a.status === 'Pending').length, icon: Clock },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="text-xs text-primary-200">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* My Appointments */}
      {myAppointments.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary-600" /> My Appointments
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Doctor</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Time</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {myAppointments.map(appt => {
                  const doc = doctors.find(d => d.id === appt.doctorId);
                  return (
                    <tr key={appt.id} className="bg-white hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-800">{doc?.name || 'Unknown'}</td>
                      <td className="px-4 py-3 text-slate-600">{appt.date}</td>
                      <td className="px-4 py-3 text-slate-600">{appt.time}</td>
                      <td className="px-4 py-3 text-slate-500 max-w-xs truncate">{appt.description}</td>
                      <td className="px-4 py-3">
                        <span className={`badge badge-${appt.status.toLowerCase()}`}>{appt.status}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Find a Doctor */}
      <section className="mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-primary-600" /> Find a Doctor
          </h2>
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              className="input pl-9 py-2.5"
              placeholder="Search by name or specialization..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Search className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>No doctors found matching "<strong>{search}</strong>"</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filtered.map(doc => (
              <DoctorCard key={doc.id} doctor={doc} onBook={setBookingDoctor} />
            ))}
          </div>
        )}
      </section>

      {/* Document Upload */}
      <DocumentUpload />

      {/* Booking Modal */}
      {bookingDoctor && (
        <Modal title="Book an Appointment" onClose={() => setBookingDoctor(null)} size="md">
          <BookingModal doctor={bookingDoctor} onClose={() => setBookingDoctor(null)} />
        </Modal>
      )}

      {/* Chatbot */}
      <ChatbotWidget theme="patient" />
    </div>
  );
}
