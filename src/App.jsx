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
  const { currentUser, page, loading } = useApp();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <span className="w-10 h-10 border-4 border-primary-500/20 border-t-primary-600 rounded-full animate-spin"></span>
      </div>
    );
  }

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
