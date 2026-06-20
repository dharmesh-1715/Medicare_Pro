import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';
import Modal from '../components/Modal';
import ChatbotWidget from '../components/ChatbotWidget';
import {
  Search, Star, Clock, CalendarDays, User, Upload, CheckCircle,
  FileText, Calendar, Stethoscope, Activity, ChevronRight, X, Plus, Trash2, Edit3
} from 'lucide-react';

// ────────── Book Appointment Modal ──────────
function BookingModal({ doctor, onClose }) {
  const { addAppointment, currentUser, appointments } = useApp();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [desc, setDesc] = useState('');
  const [booked, setBooked] = useState(false);
  const [error, setError] = useState('');

  const hasPending = appointments.some(a => a.doctorId === doctor.id && a.status === 'Pending');

  const handleBook = async (e) => {
    e.preventDefault();
    if (hasPending) {
      setError("You already have a pending appointment request with this doctor.");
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
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {doctor.availableSlots.map(slot => (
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
            {!time && <p className="text-xs text-amber-600 mt-1.5">Please select a time slot.</p>}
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

          <button type="submit" disabled={!time || !date || !desc} className="btn-primary w-full justify-center py-3">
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
      await addDoctorReview(doctor.id, rating, comment);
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
    profile_image_url: patient.profile_image_url || '',
    phone: patient.phone || '',
    age: patient.age || '',
    home_address: patient.condition || '',
    city: '', state: '', postal_code: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updatePatientProfile({
        name: form.name,
        profile_image_url: form.profile_image_url,
        phone: form.phone,
        age: parseInt(form.age, 10),
        home_address: form.home_address,
        city: form.city, state: form.state, postal_code: form.postal_code
      });
      onClose();
    } catch (err) {
      alert("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div><label className="label">Full Name</label><input name="name" className="input" value={form.name} onChange={handleChange} required /></div>
      <div><label className="label">Profile Image URL</label><input name="profile_image_url" className="input" placeholder="https://example.com/avatar.png" value={form.profile_image_url} onChange={handleChange} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Phone</label><input name="phone" className="input" value={form.phone} onChange={handleChange} required /></div>
        <div><label className="label">Age</label><input name="age" type="number" className="input" value={form.age} onChange={handleChange} required /></div>
      </div>
      <div><label className="label">Home Address</label><input name="home_address" className="input" value={form.home_address} onChange={handleChange} required /></div>
      <div className="grid grid-cols-3 gap-3">
        <div><label className="label">City</label><input name="city" className="input" value={form.city} onChange={handleChange} required /></div>
        <div><label className="label">State</label><input name="state" className="input" value={form.state} onChange={handleChange} required /></div>
        <div><label className="label">ZIP</label><input name="postal_code" className="input" value={form.postal_code} onChange={handleChange} required /></div>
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
                <a href={`http://localhost:8080/${doc.file_url}`} target="_blank" rel="noreferrer" className="text-sm font-medium text-slate-700 hover:text-primary-600 truncate">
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
  const { doctors, appointments, currentUser } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [ratingDoctor, setRatingDoctor] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [viewAllDoctors, setViewAllDoctors] = useState(false);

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
            rating: d.rating ?? 5.0, availableSlots: ['9:00 AM', '10:30 AM', '2:00 PM', '4:00 PM'],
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
  }, [searchTerm, doctors]);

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
                      <div>
                        <h3 className="font-bold text-slate-800 line-clamp-1">{doctor.name}</h3>
                        <p className="text-xs font-semibold text-primary-600 mb-1">{doctor.specialization}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1 font-medium text-amber-500 bg-amber-50 px-1.5 py-0.5 rounded-md">
                            <Star className="w-3 h-3" fill="currentColor" /> {doctor.rating}
                          </span>
                          <span>•</span>
                          <span>{doctor.experience}</span>
                        </div>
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
                {appointments.slice(0, 4).map(appt => (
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
                    {appt.status === 'Approved' && (
                      <button onClick={() => setRatingDoctor({id: appt.doctorId, name: appt.doctorName})} className="mt-2 text-xs font-semibold text-primary-600 hover:underline">
                        Rate Experience
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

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
