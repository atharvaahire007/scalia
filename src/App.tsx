import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { UserProfileModal } from './components/UserProfileModal';

// Views
import { HomeView } from './views/HomeView';
import { ProjectsView } from './views/ProjectsView';
import { ProjectDetailView } from './views/ProjectDetailView';
import { TalentView } from './views/TalentView';
import { FreelancerProfileView } from './views/FreelancerProfileView';
import { FreelancerDashboardView } from './views/FreelancerDashboardView';
import { ClientDashboardView } from './views/ClientDashboardView';
import { MessagesView } from './views/MessagesView';
import { AdminView } from './views/AdminView';
import { HowItWorksView } from './views/HowItWorksView';
import { PricingView } from './views/PricingView';
import { SafetyView } from './views/SafetyView';
import { PaymentGatewayView } from './views/PaymentGatewayView';
import { ProfileAccountView } from './views/ProfileAccountView';

function AppContent() {
  const {
    isAuthModalOpen,
    closeAuthModal,
    authModalRole,
    authModalMode,
    isAdminLoginModalOpen,
    closeAdminLoginModal,
    isProfileModalOpen,
    closeProfileModal
  } = useApp();
  const [currentRoute, setCurrentRoute] = useState<string>('home');
  const [routeParams, setRouteParams] = useState<Record<string, string>>({});

  const navigate = (route: string, params: Record<string, string> = {}) => {
    setCurrentRoute(route);
    setRouteParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Render active view
  const renderView = () => {
    switch (currentRoute) {
      case 'home':
        return <HomeView navigate={navigate} />;
      case 'projects':
        return (
          <ProjectsView 
            initialSearch={routeParams.q} 
            initialCategory={routeParams.category} 
            navigate={navigate} 
          />
        );
      case 'project-detail':
        return (
          <ProjectDetailView 
            projectId={routeParams.id || ''} 
            navigate={navigate} 
          />
        );
      case 'talent':
        return (
          <TalentView 
            initialSearch={routeParams.q} 
            initialCategory={routeParams.category} 
            navigate={navigate} 
          />
        );
      case 'freelancer-profile':
        return (
          <FreelancerProfileView 
            username={routeParams.username || ''} 
            navigate={navigate} 
          />
        );
      case 'dashboard-freelancer':
        return <FreelancerDashboardView navigate={navigate} initialTab={routeParams.tab} />;
      case 'dashboard-client':
        return <ClientDashboardView navigate={navigate} initialTab={routeParams.tab} />;
      case 'messages':
        return <MessagesView navigate={navigate} initialConversationId={routeParams.conversationId} />;
      case 'admin':
        return <AdminView navigate={navigate} />;
      case 'how-it-works':
        return <HowItWorksView navigate={navigate} />;
      case 'pricing':
        return <PricingView navigate={navigate} />;
      case 'safety':
        return <SafetyView navigate={navigate} />;
      case 'payment-gateway':
        return <PaymentGatewayView navigate={navigate} initialTab={routeParams.tab} />;
      case 'profile-account':
        return <ProfileAccountView navigate={navigate} initialSection={routeParams.section} />;
      default:
        return <HomeView navigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Navbar currentRoute={currentRoute} navigate={navigate} />
      <main className="flex-1">
        {renderView()}
      </main>
      <Footer navigate={navigate} />
      {isAuthModalOpen && (
        <AuthModal 
          isOpen={isAuthModalOpen} 
          onClose={closeAuthModal} 
          initialRole={authModalRole}
          initialMode={authModalMode}
          navigate={navigate} 
        />
      )}
      {isAdminLoginModalOpen && (
        <AdminLoginModal
          isOpen={isAdminLoginModalOpen}
          onClose={closeAdminLoginModal}
          navigate={navigate}
        />
      )}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={closeProfileModal}
        navigate={navigate}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
