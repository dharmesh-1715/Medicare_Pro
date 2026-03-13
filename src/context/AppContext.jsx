import React, { createContext, useContext, useState } from 'react';

const AppContext = createContext(null);

const initialDoctors = [
  { id: 1, name: 'Dr. Ananya Krishnan', specialization: 'Cardiologist', experience: '14 years', avatar: 'AK', availableSlots: ['9:00 AM', '10:30 AM', '2:00 PM', '4:00 PM'], rating: 4.9, patients: 320, email: 'ananya.krishnan@medicarepro.in' },
  { id: 2, name: 'Dr. Rohan Mehta', specialization: 'Neurologist', experience: '11 years', avatar: 'RM', availableSlots: ['8:30 AM', '11:00 AM', '1:30 PM', '3:30 PM'], rating: 4.8, patients: 280, email: 'rohan.mehta@medicarepro.in' },
  { id: 3, name: 'Dr. Meera Iyer', specialization: 'Dermatologist', experience: '9 years', avatar: 'MI', availableSlots: ['10:00 AM', '12:00 PM', '2:30 PM', '5:00 PM'], rating: 4.7, patients: 195, email: 'meera.iyer@medicarepro.in' },
  { id: 4, name: 'Dr. Arjun Sharma', specialization: 'Orthopedic Surgeon', experience: '17 years', avatar: 'AS', availableSlots: ['9:30 AM', '11:30 AM', '3:00 PM', '4:30 PM'], rating: 4.9, patients: 410, email: 'arjun.sharma@medicarepro.in' },
];

const initialPatients = [
  { id: 1, name: 'Priya Nair', age: 34, email: 'priya.nair@example.com', phone: '+91 98765-43210', condition: 'Hypertension', joined: '2024-01-15' },
  { id: 2, name: 'Rahul Gupta', age: 52, email: 'rahul.gupta@example.com', phone: '+91 98765-43211', condition: 'Diabetes Type 2', joined: '2024-02-20' },
  { id: 3, name: 'Kavya Reddy', age: 28, email: 'kavya.reddy@example.com', phone: '+91 98765-43212', condition: 'Migraine', joined: '2024-03-05' },
  { id: 4, name: 'Aditya Singh', age: 45, email: 'aditya.singh@example.com', phone: '+91 98765-43213', condition: 'Knee Pain', joined: '2024-03-18' },
  { id: 5, name: 'Sunita Verma', age: 61, email: 'sunita.verma@example.com', phone: '+91 98765-43214', condition: 'Arthritis', joined: '2024-04-02' },
];

const initialAppointments = [
  { id: 1, patientName: 'Priya Nair', patientId: 1, doctorId: 1, date: '2026-03-18', time: '9:00 AM', description: 'Regular checkup for blood pressure monitoring', status: 'Pending' },
  { id: 2, patientName: 'Rahul Gupta', patientId: 2, doctorId: 2, date: '2026-03-19', time: '11:00 AM', description: 'Headaches and dizziness for the past 3 days', status: 'Approved' },
  { id: 3, patientName: 'Kavya Reddy', patientId: 3, doctorId: 2, date: '2026-03-20', time: '1:30 PM', description: 'Severe migraine episodes, need prescription review', status: 'Pending' },
  { id: 4, patientName: 'Aditya Singh', patientId: 4, doctorId: 3, date: '2026-03-21', time: '10:00 AM', description: 'Skin rash on left arm, appeared last week', status: 'Declined' },
  { id: 5, patientName: 'Sunita Verma', patientId: 5, doctorId: 4, date: '2026-03-22', time: '3:00 PM', description: 'Post-surgery follow-up for knee replacement', status: 'Approved' },
  { id: 6, patientName: 'Priya Nair', patientId: 1, doctorId: 4, date: '2026-03-25', time: '4:30 PM', description: 'Knee pain consultation', status: 'Pending' },
];

const initialNurses = [
  { id: 1, name: 'Nurse Deepa Pillai', shift: 'Morning (7am–3pm)', ward: 'Cardiology', email: 'deepa.pillai@medicarepro.in', phone: '+91 98765-44201', status: 'On Duty' },
  { id: 2, name: 'Nurse Vikram Rao', shift: 'Afternoon (3pm–11pm)', ward: 'Neurology', email: 'vikram.rao@medicarepro.in', phone: '+91 98765-44202', status: 'On Duty' },
  { id: 3, name: 'Nurse Nisha Joshi', shift: 'Night (11pm–7am)', ward: 'General', email: 'nisha.joshi@medicarepro.in', phone: '+91 98765-44203', status: 'Off Duty' },
  { id: 4, name: 'Nurse Suresh Babu', shift: 'Morning (7am–3pm)', ward: 'Surgery', email: 'suresh.babu@medicarepro.in', phone: '+91 98765-44204', status: 'On Duty' },
];

const MOCK_USERS = {
  admin: { id: 'admin-1', name: 'Rajesh Kumar', email: 'rajesh.kumar@medicarepro.in', role: 'admin' },
  doctor: { id: 1, name: 'Dr. Ananya Krishnan', email: 'ananya.krishnan@medicarepro.in', role: 'doctor', specialization: 'Cardiologist' },
  patient: { id: 1, name: 'Priya Nair', email: 'priya.nair@example.com', role: 'patient' },
};

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState('home');
  const [doctors, setDoctors] = useState(initialDoctors);
  const [patients, setPatients] = useState(initialPatients);
  const [appointments, setAppointments] = useState(initialAppointments);
  const [nurses, setNurses] = useState(initialNurses);

  const login = (role) => {
    setCurrentUser(MOCK_USERS[role]);
    setPage('dashboard');
  };

  const logout = () => {
    setCurrentUser(null);
    setPage('home');
  };

  const updateAppointmentStatus = (id, status) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  const addAppointment = (appt) => {
    setAppointments(prev => [...prev, { ...appt, id: Date.now() }]);
  };

  const addNurse = (nurse) => {
    setNurses(prev => [...prev, { ...nurse, id: Date.now() }]);
  };

  const removeNurse = (id) => {
    setNurses(prev => prev.filter(n => n.id !== id));
  };

  const addDoctor = (doc) => {
    setDoctors(prev => [...prev, { ...doc, id: Date.now(), availableSlots: ['9:00 AM', '2:00 PM'], rating: 4.5, patients: 0 }]);
  };

  const removeDoctor = (id) => {
    setDoctors(prev => prev.filter(d => d.id !== id));
  };

  const addPatient = (pat) => {
    setPatients(prev => [...prev, { ...pat, id: Date.now(), joined: new Date().toISOString().split('T')[0] }]);
  };

  const removePatient = (id) => {
    setPatients(prev => prev.filter(p => p.id !== id));
  };

  return (
    <AppContext.Provider value={{
      currentUser, login, logout,
      page, setPage,
      doctors, patients, appointments, nurses,
      updateAppointmentStatus, addAppointment,
      addNurse, removeNurse,
      addDoctor, removeDoctor,
      addPatient, removePatient,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
