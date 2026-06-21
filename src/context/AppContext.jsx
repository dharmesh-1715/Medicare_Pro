import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';

const AppContext = createContext(null);

const DEFAULT_APPOINTMENT_SLOTS = [
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
  '6:00 PM',
  '7:00 PM',
  '8:00 PM',
  '9:00 PM',
];

const formatShortAddress = (details = {}) => {
  const parts = [details.clinic_address, details.city, details.state].filter(Boolean);
  return parts.length ? parts.join(', ') : 'Clinic address not available';
};

// ── Mapping helpers ──
// Transform backend User+Doctor into the flat shape the dashboards expect
const mapDoctor = (u) => ({
  id: u.doctor_details?.id || u.id,
  userId: u.id,
  name: u.name,
  email: u.email,
  specialization: u.doctor_details?.specialization || 'General Physician',
  experience: u.doctor_details?.experience || '0 years',
  avatar: u.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
  rating: u.doctor_details?.rating ?? 1.0,
  patients: u.doctor_details?.patients_count ?? 0,
  address: formatShortAddress(u.doctor_details),
  availableSlots: DEFAULT_APPOINTMENT_SLOTS,
});

const mapPatient = (u) => ({
  id: u.patient_details?.id || u.id,
  userId: u.id,
  name: u.name,
  email: u.email,
  age: u.patient_details?.age || 0,
  phone: u.patient_details?.phone || '',
  address: u.patient_details?.home_address || '',
  city: u.patient_details?.city || '',
  state: u.patient_details?.state || '',
  postalCode: u.patient_details?.postal_code || '',
  joined: u.patient_details?.joined_at
    ? new Date(u.patient_details.joined_at).toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0],
});

const mapDoctorFromSearch = (d) => ({
  id: d.id,
  userId: d.user_id,
  name: d.user_details?.name || 'Doctor',
  email: d.user_details?.email || '',
  specialization: d.specialization,
  experience: d.experience,
  avatar: (d.user_details?.name || 'Dr').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
  rating: d.rating ?? 1.0,
  patients: d.patients_count ?? 0,
  address: formatShortAddress(d),
  availableSlots: DEFAULT_APPOINTMENT_SLOTS,
});

const mapAppointment = (a) => ({
  id: a.id,
  patientId: a.patient_id,
  patientName: a.patient_details?.user_details?.name || 'Patient',
  doctorId: a.doctor_id,
  doctorName: a.doctor_details?.user_details?.name || 'Doctor',
  doctorSpecialization: a.doctor_details?.specialization || '',
  doctorAddress: formatShortAddress(a.doctor_details),
  date: a.date,
  time: a.time,
  description: a.description,
  status: a.status,
  hasReview: Boolean(a.has_review),
});

const mapNurse = (n) => ({
  id: n.id,
  name: n.name,
  email: n.email,
  ward: n.department,
  department: n.department,
  status: n.status,
  shift: n.shift || 'Morning (7am-3pm)',
  phone: n.phone || '',
  assignedPatientId: n.assigned_patient_id || null,
  assignedPatientName: n.assigned_patient_name || '',
});

const mapAssignedNurse = (n) => n ? ({
  id: n.id,
  name: n.name,
  email: n.email,
  ward: n.department,
  department: n.department,
  status: n.status,
  shift: n.shift || 'Morning (7am-3pm)',
  phone: n.phone || '',
}) : null;

// ──────────────────────────────────────────
export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState('home');
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [nurses, setNurses] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [assignedNurse, setAssignedNurse] = useState(null);
  const [loading, setLoading] = useState(true);

  // ── Load data based on role ──
  const loadRoleData = useCallback(async (user) => {
    try {
      const notificationsPromise = api.getNotifications().catch(() => []);
      if (user.role !== 'patient') {
        setAssignedNurse(null);
      }
      if (user.role === 'admin') {
        const [docsRes, patsRes, apptsRes] = await Promise.all([
          api.listUsers('doctor'),
          api.listUsers('patient'),
          api.getAdminAppointments(),
        ]);
        setDoctors((docsRes.users || []).map(mapDoctor));
        setPatients((patsRes.users || []).map(mapPatient));
        setAppointments((apptsRes || []).map(mapAppointment));
      } else if (user.role === 'doctor') {
        const [apptsRes, nursesRes] = await Promise.all([
          api.getDoctorAppointments(),
          api.getNurses(),
        ]);
        setAppointments((apptsRes || []).map(mapAppointment));
        setNurses((nursesRes || []).map(mapNurse));
      } else if (user.role === 'patient') {
        const [apptsRes, docsRes, docsVault, profileRes] = await Promise.all([
          api.getPatientAppointments(),
          api.searchDoctors(),
          api.getPatientDocuments(),
          api.getPatientProfile(),
        ]);
        setAppointments((apptsRes || []).map(mapAppointment));
        setDoctors((docsRes || []).map(mapDoctorFromSearch));
        setDocuments(docsVault || []);
        setAssignedNurse(mapAssignedNurse(profileRes.nurse_details));
      }
      const notifs = await notificationsPromise;
      setNotifications(notifs || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    }
  }, []);

  // ── Restore session on mount ──
  useEffect(() => {
    const token = localStorage.getItem('medicare_token');
    const saved = localStorage.getItem('medicare_user');
    if (token && saved) {
      try {
        const user = JSON.parse(saved);
        setCurrentUser(user);
        setPage('dashboard');
        loadRoleData(user).finally(() => setLoading(false));
      } catch {
        localStorage.removeItem('medicare_token');
        localStorage.removeItem('medicare_user');
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, [loadRoleData]);

  // ── Auth actions ──
  const login = async (email, password, role) => {
    const data = await api.login(email, password, role);
    const user = {
      ...data.user,
      // Map id to the role-specific id so dashboard filters work correctly
      id: data.user.role === 'doctor'
        ? data.user.doctor_id
        : data.user.role === 'patient'
          ? data.user.patient_id
          : data.user.id,
      userId: data.user.id,
    };
    localStorage.setItem('medicare_token', data.token);
    localStorage.setItem('medicare_user', JSON.stringify(user));
    setCurrentUser(user);
    setPage('dashboard');
    await loadRoleData(user);
  };

  const logout = async () => {
    try { await api.logout(); } catch { /* ignore */ }
    localStorage.removeItem('medicare_token');
    localStorage.removeItem('medicare_user');
    setCurrentUser(null);
    setDoctors([]);
    setPatients([]);
    setAppointments([]);
    setNurses([]);
    setDocuments([]);
    setNotifications([]);
    setAssignedNurse(null);
    setPage('home');
  };

  const register = async (payload) => {
    return await api.register(payload);
  };

  const updateDoctorProfile = async (payload) => {
    const res = await api.updateDoctorProfile(payload);
    const updatedDoc = res.doctor;
    const updatedUser = {
      ...currentUser,
      name: updatedDoc.user_details?.name || currentUser.name,
      profile_image_url: updatedDoc.user_details?.profile_image_url || currentUser.profile_image_url,
      specialization: updatedDoc.specialization || currentUser.specialization,
      experience: updatedDoc.experience || currentUser.experience,
      clinic_address: updatedDoc.clinic_address || currentUser.clinic_address,
      city: updatedDoc.city || currentUser.city,
      state: updatedDoc.state || currentUser.state,
      postal_code: updatedDoc.postal_code || currentUser.postal_code,
    };
    localStorage.setItem('medicare_user', JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);
    await loadRoleData(updatedUser);
  };

  const updatePatientProfile = async (payload) => {
    const res = await api.updatePatientProfile(payload);
    const updatedPat = res.patient;
    const updatedUser = {
      ...currentUser,
      name: updatedPat.user_details?.name || currentUser.name,
      profile_image_url: updatedPat.user_details?.profile_image_url || currentUser.profile_image_url,
      phone: updatedPat.phone || currentUser.phone,
      age: updatedPat.age || currentUser.age,
      address: updatedPat.home_address || currentUser.address,
      city: updatedPat.city || currentUser.city,
      state: updatedPat.state || currentUser.state,
      postal_code: updatedPat.postal_code || currentUser.postal_code,
    };
    localStorage.setItem('medicare_user', JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);
    await loadRoleData(updatedUser);
  };

  // ── Admin CRUD ──
  const addDoctor = async (data) => {
    await api.provisionUser(data);
    if (currentUser) await loadRoleData(currentUser);
  };

  const removeDoctor = async (id) => {
    const doc = doctors.find(d => d.id === id);
    const uid = doc?.userId || id;
    await api.deleteUser(uid);
    if (currentUser) await loadRoleData(currentUser);
  };

  const addPatient = async (data) => {
    await api.provisionUser(data);
    if (currentUser) await loadRoleData(currentUser);
  };

  const removePatient = async (id) => {
    const pat = patients.find(p => p.id === id);
    const uid = pat?.userId || id;
    await api.deleteUser(uid);
    if (currentUser) await loadRoleData(currentUser);
  };

  // ── Appointments ──
  const addAppointment = async (data) => {
    await api.createAppointment(data);
    if (currentUser) await loadRoleData(currentUser);
  };

  const updateAppointmentStatus = async (id, status) => {
    await api.updateAppointmentStatus(id, status);
    if (currentUser) await loadRoleData(currentUser);
  };

  // ── Nurses ──
  const addNurse = async (data) => {
    await api.addNurse(data);
    if (currentUser) await loadRoleData(currentUser);
  };

  const updateNurse = async (id, data) => {
    await api.updateNurse(id, data);
    if (currentUser) await loadRoleData(currentUser);
  };

  const removeNurse = async (id) => {
    await api.deleteNurse(id);
    if (currentUser) await loadRoleData(currentUser);
  };

  const allocateNurse = async (patientId, nurseId) => {
    await api.allocateNurse(patientId, nurseId);
    if (currentUser) await loadRoleData(currentUser);
  };

  const addDoctorReview = async (doctorId, rating, comment, appointmentId) => {
    await api.addDoctorReview(doctorId, rating, comment, appointmentId);
    // Don't necessarily need to reload everything, but good for freshness
    if (currentUser) await loadRoleData(currentUser);
  };

  // ── Documents ──
  const uploadDocument = async (file) => {
    await api.uploadDocument(file);
    if (currentUser) await loadRoleData(currentUser);
  };

  const deleteDocument = async (id) => {
    await api.deleteDocument(id);
    if (currentUser) await loadRoleData(currentUser);
  };

  const markNotificationRead = async (id) => {
    await api.markNotificationRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  return (
    <AppContext.Provider value={{
      currentUser, login, logout, register,
      page, setPage, loading,
      doctors, patients, appointments, nurses, documents, notifications, assignedNurse,
      defaultAppointmentSlots: DEFAULT_APPOINTMENT_SLOTS,
      markNotificationRead,
      updateAppointmentStatus, addAppointment,
      addNurse, updateNurse, removeNurse, allocateNurse,
      addDoctor, removeDoctor,
      addPatient, removePatient,
      uploadDocument, deleteDocument,
      updateDoctorProfile, updatePatientProfile, addDoctorReview,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
