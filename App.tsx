
import React, { useState } from 'react';
import { AppProvider, useApp } from './services/appContext';
import Auth from './components/Auth';
import ClientDashboard from './components/ClientDashboard';
import AdminDashboard from './components/AdminDashboard';
import PublicSignup from './components/PublicSignup';
import LandingPage from './components/LandingPage';
import { UserRole } from './types';
import { LogOut, PlayCircle } from 'lucide-react';

// Wrapper component to consume context
const MainApp = () => {
  const { currentUser, logout } = useApp();
  const [currentView, setCurrentView] = useState<'landing' | 'auth' | 'public_referral'>('landing');
  const [selectedPlan, setSelectedPlan] = useState<{ name: string; price: number; id: string } | null>(null);

  // Helper: Reset view and plan when logging out
  const handleLogout = () => {
    logout();
    setCurrentView('landing');
    setSelectedPlan(null);
  };

  const handlePlanSelection = (plan: { name: string; price: number; id: string }) => {
    setSelectedPlan(plan);
    setCurrentView('auth');
  };

  const goToLogin = () => {
    setSelectedPlan(null); // Just normal login
    setCurrentView('auth');
  };

  if (!currentUser) {
    if (currentView === 'landing') {
      return (
        <LandingPage 
          onPlanSelect={handlePlanSelection} 
          onLoginClick={goToLogin} 
        />
      );
    }

    if (currentView === 'public_referral') {
      return <PublicSignup onBack={() => setCurrentView('landing')} />;
    }

    // AUTH VIEW (Login/Register)
    return (
      <Auth 
        onPublicSignup={() => setCurrentView('public_referral')} 
        selectedPlan={selectedPlan}
        onClearPlan={() => {
          setSelectedPlan(null);
          setCurrentView('landing');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-red-600 rounded-lg flex items-center justify-center mr-3 shadow-sm">
                 <PlayCircle className="text-white w-6 h-6" />
              </div>
              <span className="font-bold text-xl text-gray-900 tracking-tight">CineStream <span className="text-red-600">Pro</span></span>
            </div>
            <div className="flex items-center gap-4">
               <span className="text-sm text-gray-500 hidden md:block">
                   Logado como <span className="font-medium text-gray-900">{currentUser.name}</span>
                   {currentUser.role === UserRole.ADMIN && <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-800 text-xs rounded-full font-bold">ADMIN</span>}
               </span>
               <button 
                onClick={handleLogout}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                title="Sair"
               >
                   <LogOut className="w-5 h-5" />
               </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentUser.role === UserRole.ADMIN ? (
          <AdminDashboard />
        ) : (
          <ClientDashboard />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 mt-auto">
          <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-400">
              &copy; 2025 CineStream Pro. Todos os direitos reservados.
          </div>
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
};

export default App;
