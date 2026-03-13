import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';

function AppRouter() {
  const { currentUser, page } = useApp();

  const renderPage = () => {
    // Unauthenticated routes
    if (!currentUser) {
      if (page === 'login') return <LoginPage />;
      if (page === 'register') return <RegisterPage />;
      return <HomePage />;
    }

    // Authenticated routes – show role dashboard
    switch (currentUser.role) {
      case 'admin': return <AdminDashboard />;
      case 'doctor': return <DoctorDashboard />;
      case 'patient': return <PatientDashboard />;
      default: return <HomePage />;
    }
  };

  const showNavbar = !(page === 'login' || page === 'register') || currentUser;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">
        {renderPage()}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
