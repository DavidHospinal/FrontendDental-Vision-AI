import { useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { LoginForm } from './components/auth/LoginForm';
import { Dashboard } from './components/dashboard/Dashboard';
import { PatientManagement } from './components/patients/PatientManagement';
import { NewPatient } from './components/patients/NewPatient';
import { AppointmentManagement } from './components/appointments/AppointmentManagement';
import { NewAnalysis } from './components/analysis/NewAnalysis';
import { ReportManagement } from './components/reports/ReportManagement';
import { CurrentPatientProvider } from './contexts/CurrentPatientContext';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState({ nombre: '', rol: 'doctor' });
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogin = (usuario: string) => {
    setCurrentUser({ nombre: usuario, rol: 'doctor' });
    setIsAuthenticated(true);
  };

  const handlePageChange = (page: string) => {
    setCurrentPage(page);
    setIsMobileMenuOpen(false);
  };

  const handleMobileMenuToggle = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  if (!isAuthenticated) {
    return <LoginForm onLogin={handleLogin} />;
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onPageChange={handlePageChange} />;
      case 'pacientes':
        return <PatientManagement onPageChange={handlePageChange} />;
      case 'nuevo-paciente':
        return <NewPatient onBack={() => setCurrentPage('pacientes')} />;
      case 'citas':
        return <AppointmentManagement />;
      case 'analisis':
        return <NewAnalysis />;
      case 'reportes':
        return <ReportManagement />;
      default:
        return <Dashboard onPageChange={handlePageChange} />;
    }
  };

  return (
    <CurrentPatientProvider>
      <div className="min-h-screen bg-gray-50 flex">
        {/* Sidebar */}
        <Sidebar
          currentPage={currentPage}
          onPageChange={handlePageChange}
          isMobileOpen={isMobileMenuOpen}
          onMobileToggle={handleMobileMenuToggle}
        />
        
        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <Header
            onMobileMenuToggle={handleMobileMenuToggle}
            currentUser={currentUser}
          />
          
          {/* Page Content */}
          <main className="flex-1 overflow-y-auto">
            {renderCurrentPage()}
          </main>

          {/* Footer */}
          <Footer />
        </div>
      </div>
    </CurrentPatientProvider>
  );
}