import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';
import Modal from '../components/Modal';
import ChatbotWidget from '../components/ChatbotWidget';
import {
  Search, Star, Clock, CalendarDays, User, Upload, CheckCircle,
  FileText, Calendar, Stethoscope, Activity, ChevronRight, X, Plus, Trash2, Edit3, MapPin, Phone
} from 'lucide-react';

const isValidFutureDate = (value) => {
  if (!value) return false;
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  const [year, month, day] = value.split('-').map(Number);
  if (date.getFullYear() !== year || date.getMonth() + 1 !== month || date.getDate() !== day) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today;
};

// ────────── Book Appointment Modal ──────────
function BookingModal({ doctor, onClose }) {
  const { addAppointment, currentUser, appointments } = useApp();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [desc, setDesc] = useState('');
  const [booked, setBooked] = useState(false);
  const [error, setError] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotLoading, setSlotLoading] = useState(false);

  const hasPending = appointments.some(a => a.doctorId === doctor.id && ['Pending', 'Approved'].includes(a.status));

  useEffect(() => {
    setTime('');
    setAvailableSlots([]);
    setError('');
    if (!date) return;
    if (!isValidFutureDate(date)) {
      setError('Please select a real date from today onward.');
      return;
    }

    let active = true;
    setSlotLoading(true);
    api.getAppointmentAvailability(doctor.id, date)
      .then(res => {
        if (active) setAvailableSlots(res.available_slots || []);
      })
      .catch(err => {
        if (active) setError(err.message || 'Failed to load available slots.');
      })
      .finally(() => {
        if (active) setSlotLoading(false);
      });

    return () => { active = false; };
  }, [date, doctor.id]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (hasPending) {
      setError("You already have an active appointment request with this doctor.");
      return;
    }
    if (!isValidFutureDate(date)) {
      setError('Please select a real date from today onward.');
      return;
    }
    if (!availableSlots.includes(time)) {
      setError('Please choose one of the available time slots.');
      return;
    }
    setError('');
    try {
      await addAppointment({
        patientName: currentUser.name,
        patientId: currentUser.id,
        doctorId: doctor.id,
        date, time, description: desc, status: 'Pending',
      });
      setBooked(true);
    } catch (err) {
      setError(err.message || "Failed to book appointment");
    }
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
      {error && <div className="p-3 text-xs text-rose-700 bg-rose-50 rounded-xl">⚠️ {error}</div>}
      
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

      {hasPending ? (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm text-center">
          You currently have a pending request with this doctor. Please wait for them to approve or decline before booking another.
        </div>
      ) : (
        <>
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
            {!date ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-500 text-center">
                Select a date to view available timings.
              </div>
            ) : slotLoading ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-500 text-center">
                Loading free slots...
              </div>
            ) : availableSlots.length === 0 ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 text-sm text-amber-700 text-center">
                No slots are free for this doctor on the selected date.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {availableSlots.map(slot => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTime(slot)}
                    className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${time === slot
                        ? 'bg-primary-600 text-white border-primary-600 shadow-md'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-primary-300 hover:bg-primary-50'
                      }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}
            {date && availableSlots.length > 0 && !time && <p className="text-xs text-amber-600 mt-1.5">Please select a time slot.</p>}
          </div>

          {/* Description */}
          <div>
            <label className="label flex items-center gap-1.5"><FileText className="w-4 h-4" /> Describe your symptoms</label>
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="E.g., I have been experiencing mild headaches for the past 2 days..."
              value={desc}
              onChange={e => setDesc(e.target.value)}
              required
            ></textarea>
          </div>

          <button type="submit" disabled={!time || !date || !desc || slotLoading} className="btn-primary w-full justify-center py-3">
            Confirm Booking
          </button>
        </>
      )}
    </form>
  );
}

// ────────── Rate Doctor Modal ──────────
function RateDoctorModal({ doctor, onClose }) {
  const { addDoctorReview } = useApp();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addDoctorReview(doctor.id, rating, comment, doctor.appointmentId);
      setSubmitted(true);
    } catch (err) {
      alert("Failed to submit review");
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-6">
        <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-slate-800 mb-2">Thank You!</h3>
        <p className="text-slate-500 text-sm mb-4">Your review helps us improve.</p>
        <button onClick={onClose} className="btn-primary mx-auto justify-center">Close</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-bold text-slate-800 mb-2">Rate your experience</h3>
      <p className="text-sm text-slate-500">How was your appointment with Dr. {doctor.name}?</p>
      
      <div>
        <label className="label">Rating (1-5)</label>
        <input type="range" min="1" max="5" step="0.5" className="w-full" value={rating} onChange={(e) => setRating(e.target.value)} />
        <div className="text-center font-bold text-amber-500 mt-2">{rating} Stars</div>
      </div>

      <div>
        <label className="label">Feedback (optional)</label>
        <textarea className="input" rows="3" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Great doctor!"></textarea>
      </div>

      <button type="submit" className="btn-primary w-full justify-center">Submit Review</button>
    </form>
  );
}

// ────────── Edit Patient Profile Modal ──────────
function EditPatientProfileModal({ patient, onClose }) {
  const { updatePatientProfile } = useApp();
  const [form, setForm] = useState({
    name: patient.name || '',
    phone: patient.phone || '',
    age: patient.age || '',
    home_address: patient.address || '',
    city: patient.city || '',
    state: patient.state || '',
    postal_code: patient.postalCode || patient.postal_code || ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = Object.fromEntries(Object.entries(form).filter(([, value]) => value !== '' && value !== null && value !== undefined));
      if (payload.age) payload.age = parseInt(payload.age, 10);
      await updatePatientProfile(payload);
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
        <div><label className="label">Phone</label><input name="phone" className="input" value={form.phone} onChange={handleChange} /></div>
        <div><label className="label">Age</label><input name="age" type="number" className="input" value={form.age} onChange={handleChange} /></div>
      </div>
      <div><label className="label">Home Address</label><input name="home_address" className="input" value={form.home_address} onChange={handleChange} /></div>
      <div className="grid grid-cols-3 gap-3">
        <div><label className="label">City</label><input name="city" className="input" value={form.city} onChange={handleChange} /></div>
        <div><label className="label">State</label><input name="state" className="input" value={form.state} onChange={handleChange} /></div>
        <div><label className="label">ZIP</label><input name="postal_code" className="input" value={form.postal_code} onChange={handleChange} /></div>
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full justify-center">{loading ? 'Saving...' : 'Save Profile'}</button>
    </form>
  );
}

// ────────── Components ──────────

function DocumentUpload() {
  const { uploadDocument, deleteDocument, documents } = useApp();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      await uploadDocument(file);
      setFile(null);
    } catch (err) {
      alert("Failed to upload document");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card shadow-card border border-slate-100">
      <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
        <FileText className="w-5 h-5 text-teal-500" />
        Medical Documents
      </h3>
      
      <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors">
        <div className="w-12 h-12 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-3">
          <Upload className="w-6 h-6 text-teal-500" />
        </div>
        <p className="text-sm font-medium text-slate-700 mb-1">Upload New Document</p>
        <p className="text-xs text-slate-500 mb-4">PDF, JPG, PNG (Max 5MB)</p>
        
        <input 
          type="file" 
          id="doc-upload" 
          className="hidden" 
          onChange={(e) => setFile(e.target.files[0])}
        />
        <label htmlFor="doc-upload" className="btn-primary inline-flex text-sm py-2 px-4 cursor-pointer">
          Browse Files
        </label>
        {file && (
          <div className="mt-3 flex items-center justify-center gap-2 text-sm text-slate-600">
            <span className="truncate max-w-[200px]">{file.name}</span>
            <button onClick={handleUpload} disabled={uploading} className="text-primary-600 font-semibold hover:underline">
              {uploading ? 'Uploading...' : 'Upload Now'}
            </button>
          </div>
        )}
      </div>

      {documents && documents.length > 0 && (
        <div className="mt-6 space-y-3">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Vault</h4>
          {documents.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50">
              <div className="flex items-center gap-3 truncate">
                <FileText className="w-4 h-4 text-slate-400" />
                <a href={`http://localhost:8080${doc.file_url?.startsWith('/') ? doc.file_url : `/${doc.file_url}`}`} target="_blank" rel="noreferrer" className="text-sm font-medium text-slate-700 hover:text-primary-600 truncate">
                  {doc.title || doc.file_url.split('/').pop()}
                </a>
              </div>
              <button onClick={() => deleteDocument(doc.id)} className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-white transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ────────── Main Dashboard ──────────
export default function PatientDashboard() {
  const { doctors, appointments, currentUser, assignedNurse, defaultAppointmentSlots } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [ratingDoctor, setRatingDoctor] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [viewAllDoctors, setViewAllDoctors] = useState(false);
  const [showAllAppointments, setShowAllAppointments] = useState(false);

  // Use local state for doctors to handle backend search
  const [searchResults, setSearchResults] = useState(doctors);

  useEffect(() => {
    // Sync when initial doctors array loads
    if (!searchTerm) {
      setSearchResults(doctors);
    }
  }, [doctors, searchTerm]);

  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (searchTerm) {
        try {
          const res = await api.searchDoctors(searchTerm);
          // Convert from raw backend shape to mapDoctorFromSearch
          const mapped = (res || []).map(d => ({
            id: d.id, userId: d.user_id, name: d.user_details?.name || 'Doctor',
            specialization: d.specialization, experience: d.experience,
            avatar: (d.user_details?.name || 'Dr').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
            rating: d.rating ?? 1.0,
            address: [d.clinic_address, d.city, d.state].filter(Boolean).join(', ') || 'Clinic address not available',
            availableSlots: defaultAppointmentSlots,
          }));
          setSearchResults(mapped);
        } catch (err) {
          console.error(err);
        }
      } else {
        setSearchResults(doctors);
      }
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [searchTerm, doctors, defaultAppointmentSlots]);

  const displayedDoctors = viewAllDoctors ? searchResults : searchResults.slice(0, 8); // 2 rows of 4 columns (sm:grid-cols-2 lg:grid-cols-4)

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto animate-fade-in pb-24">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row gap-6 mb-8 items-start md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
            Hello, <span className="text-primary-600">{currentUser?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-slate-500 mt-1 flex items-center gap-2">
            <User className="w-4 h-4" /> Manage your health & appointments
          </p>
        </div>
        <button onClick={() => setEditingProfile(true)} className="btn-secondary whitespace-nowrap hidden md:flex items-center gap-2">
          <Edit3 className="w-4 h-4" /> Edit Profile
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Discover & Doctors */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Search Bar */}
          <div className="card bg-gradient-to-r from-primary-600 to-teal-500 shadow-xl border-0 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Stethoscope className="w-48 h-48" />
            </div>
            <div className="relative z-10 text-white">
              <h2 className="text-2xl font-bold mb-2">Find a Specialist</h2>
              <p className="text-primary-100 mb-6 font-medium">Book appointments with top-rated doctors instantly.</p>
              <div className="relative max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by name or specialization..."
                  className="w-full pl-12 pr-4 py-3.5 bg-white text-slate-800 rounded-2xl shadow-sm focus:ring-4 focus:ring-white/20 outline-none transition-all font-medium"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Doctors Grid */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <User className="w-5 h-5 text-teal-600" /> Recommended Doctors
              </h2>
            </div>
            
            {searchResults.length === 0 ? (
              <div className="text-center py-12 card text-slate-500">No doctors found.</div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
                {displayedDoctors.map(doctor => (
                  <div key={doctor.id} className="card shadow-card hover:shadow-lg transition-all duration-300 border border-slate-100 flex flex-col group p-4">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-primary-100 to-teal-100 text-primary-700 rounded-2xl flex items-center justify-center font-bold text-xl flex-shrink-0 group-hover:scale-105 transition-transform">
                        {doctor.avatar}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-slate-800 truncate" title={doctor.name}>{doctor.name}</h3>
                        <p className="text-xs font-semibold text-primary-600 mb-1 truncate" title={doctor.specialization}>{doctor.specialization}</p>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                          <span className="flex items-center gap-1 font-medium text-amber-500 bg-amber-50 px-1.5 py-0.5 rounded-md flex-shrink-0">
                            <Star className="w-3 h-3" fill="currentColor" /> {doctor.rating}
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="truncate">{doctor.experience}</span>
                        </div>
                        <p className="mt-2 text-xs text-slate-500 line-clamp-2 flex gap-1.5">
                          <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-teal-500" />
                          <span>{doctor.address}</span>
                        </p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => setSelectedDoctor(doctor)}
                      className="mt-auto btn-primary w-full justify-center py-2.5 text-sm bg-slate-800 hover:bg-slate-900 shadow-none hover:shadow-md"
                    >
                      Book Visit
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {searchResults.length > 8 && (
              <button 
                onClick={() => setViewAllDoctors(!viewAllDoctors)}
                className="w-full mt-4 py-3 rounded-xl border-2 border-dashed border-slate-200 text-slate-500 font-semibold hover:bg-slate-50 hover:text-slate-700 transition-colors"
              >
                {viewAllDoctors ? 'Show Less' : `View All ${searchResults.length} Doctors`}
              </button>
            )}
          </section>

        </div>

        {/* Right Column: Appointments & Documents */}
        <div className="space-y-8">
          <section className="card shadow-card border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-primary-600" />
                My Appointments
              </div>
            </h3>

            {appointments.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <Calendar className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p className="text-sm">No upcoming appointments.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {(showAllAppointments ? appointments : appointments.slice(0, 4)).map(appt => (
                  <div key={appt.id} className="p-3.5 rounded-xl border border-slate-100 bg-white hover:border-primary-200 transition-colors group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary-50 text-primary-700 flex items-center justify-center font-bold text-xs">
                          {appt.doctorName[0]}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-slate-800 leading-tight">Dr. {appt.doctorName}</p>
                          <p className="text-[10px] uppercase font-semibold tracking-wider text-slate-400">{appt.date} • {appt.time}</p>
                        </div>
                      </div>
                      <span className={`badge badge-${appt.status.toLowerCase()}`}>
                        {appt.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 bg-slate-50 p-2 rounded-lg line-clamp-2">
                      {appt.description}
                    </p>
                    <p className="mt-2 text-xs text-slate-500 flex gap-1.5">
                      <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-teal-500" />
                      <span>{appt.doctorAddress}</span>
                    </p>
                    {appt.status === 'Completed' && !appt.hasReview && (
                      <button onClick={() => setRatingDoctor({id: appt.doctorId, name: appt.doctorName, appointmentId: appt.id})} className="mt-2 text-xs font-semibold text-primary-600 hover:underline">
                        Rate Experience
                      </button>
                    )}
                  </div>
                ))}
                {appointments.length > 4 && (
                  <button 
                    onClick={() => setShowAllAppointments(!showAllAppointments)}
                    className="w-full mt-3 py-2 rounded-xl border border-slate-200 text-slate-500 font-semibold text-xs hover:bg-slate-50 hover:text-slate-700 transition-colors"
                  >
                    {showAllAppointments ? 'Show Less' : `Show More (${appointments.length - 4} more)`}
                  </button>
                )}
              </div>
            )}
          </section>

          {assignedNurse && (
            <section className="card shadow-card border border-slate-100">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-teal-500" />
                Assigned Nurse
              </h3>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-sm">
                  {assignedNurse.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'N'}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-800">{assignedNurse.name}</p>
                  <p className="text-xs text-slate-500">{assignedNurse.department || assignedNurse.ward}</p>
                  <p className="mt-2 text-sm text-slate-600 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-teal-500" />
                    {assignedNurse.phone || 'Phone number not available'}
                  </p>
                </div>
              </div>
            </section>
          )}

          <DocumentUpload />
        </div>
      </div>

      <ChatbotWidget />

      {/* Modals */}
      {selectedDoctor && (
        <Modal title="Book Appointment" onClose={() => setSelectedDoctor(null)}>
          <BookingModal doctor={selectedDoctor} onClose={() => setSelectedDoctor(null)} />
        </Modal>
      )}

      {ratingDoctor && (
        <Modal title="Rate Doctor" onClose={() => setRatingDoctor(null)}>
          <RateDoctorModal doctor={ratingDoctor} onClose={() => setRatingDoctor(null)} />
        </Modal>
      )}

      {editingProfile && (
        <Modal title="Edit Profile" onClose={() => setEditingProfile(false)}>
          <EditPatientProfileModal patient={currentUser} onClose={() => setEditingProfile(false)} />
        </Modal>
      )}
    </div>
  );
}
