import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';

const AppContext = createContext(null);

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
  rating: u.doctor_details?.rating ?? 5.0,
  patients: u.doctor_details?.patients_count ?? 0,
  availableSlots: ['9:00 AM', '10:30 AM', '2:00 PM', '4:00 PM'],
});

const mapPatient = (u) => ({
  id: u.patient_details?.id || u.id,
  userId: u.id,
  name: u.name,
  email: u.email,
  age: u.patient_details?.age || 0,
  phone: u.patient_details?.phone || '',
  condition: u.patient_details?.home_address || 'General Care',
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
  rating: d.rating ?? 5.0,
  patients: d.patients_count ?? 0,
  availableSlots: ['9:00 AM', '10:30 AM', '2:00 PM', '4:00 PM'],
});

const mapAppointment = (a) => ({
  id: a.id,
  patientId: a.patient_id,
  patientName: a.patient_details?.user_details?.name || 'Patient',
  doctorId: a.doctor_id,
  doctorName: a.doctor_details?.user_details?.name || 'Doctor',
  date: a.date,
  time: a.time,
  description: a.description,
  status: a.status,
});

const mapNurse = (n) => ({
  id: n.id,
  name: n.name,
  email: n.email,
  ward: n.department,
  department: n.department,
  status: n.status,
  shift: 'Morning (7am–3pm)',
  phone: '',
});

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
  const [loading, setLoading] = useState(true);

  // ── Load data based on role ──
  const loadRoleData = useCallback(async (user) => {
    try {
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
        const [apptsRes, docsRes, docsVault, notifs] = await Promise.all([
          api.getPatientAppointments(),
          api.searchDoctors(),
          api.getPatientDocuments(),
          api.getNotifications(),
        ]);
        setAppointments((apptsRes || []).map(mapAppointment));
        setDoctors((docsRes || []).map(mapDoctorFromSearch));
        setDocuments(docsVault || []);
        setNotifications(notifs || []);
      }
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
    setPage('home');
  };

  const register = async (payload) => {
    return await api.register(payload);
  };

  const updateDoctorProfile = async (payload) => {
    const updatedDoc = await api.updateDoctorProfile(payload);
    const updatedUser = {
      ...currentUser,
      name: updatedDoc.user_details?.name || currentUser.name,
      profile_image_url: updatedDoc.user_details?.profile_image_url || currentUser.profile_image_url,
      specialization: updatedDoc.specialization || currentUser.specialization,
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

  const addDoctorReview = async (doctorId, rating, comment) => {
    await api.addDoctorReview(doctorId, rating, comment);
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

  return (
    <AppContext.Provider value={{
      currentUser, login, logout, register,
      page, setPage, loading,
      doctors, patients, appointments, nurses, documents, notifications,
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
