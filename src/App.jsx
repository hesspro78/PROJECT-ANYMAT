import React, { useEffect, useState, useCallback } from 'react';
import { AuthProvider, useAuth } from '@/hooks/useAuth.jsx';
import { Toaster } from '@/components/ui/toaster';
import LoginForm from '@/components/LoginForm';
import Dashboard from '@/components/Dashboard';
import AdminPanel from '@/components/AdminPanel';
import QRScannerPage from '@/components/QRScannerPage';
import KioskLockScreen from '@/components/KioskLockScreen';
import ClockingInterface from '@/components/ClockingInterface';
import { AppSettingsProvider, useAppSettings } from '@/contexts/AppSettingsContext';
import { ThemeProvider, useTheme } from '@/contexts/ThemeContext';
import NotificationToast from '@/components/NotificationToast'; // Import de NotificationToast ici
import GlobalRobotAnimation from '@/components/GlobalRobotAnimation'; // Import du système d'animation global

const MainApp = () => {
  const { session, loading: authLoading, userProfile } = useAuth();
  const { appName, appLogo, loadInitialSettings, loadingSettings } = useAppSettings();
  const { applyCurrentTheme } = useTheme();
  const [view, setView] = useState('main'); // 'main', 'clocking', 'admin', 'qr'

  // États pour gérer la NotificationToast
  const [showNotificationToast, setShowNotificationToast] = useState(false);
  const [notificationData, setNotificationData] = useState(null);

  useEffect(() => {
    document.title = appName;
    const favicon = document.querySelector("link[rel~='icon']");
    if (favicon) {
      favicon.href = appLogo;
    }
  }, [appName, appLogo]);

  useEffect(() => {
    applyCurrentTheme();
  }, [applyCurrentTheme]);
  
  useEffect(() => {
    if (session?.user) {
      loadInitialSettings(session.user);
    } else if (!authLoading) { 
      loadInitialSettings(null);
    }
  }, [session, loadInitialSettings, authLoading]);

  // Effet pour gérer l'affichage de la notification et le changement de vue subséquent
  useEffect(() => {
    let timer;
    if (showNotificationToast && notificationData) {
      console.log('App.jsx: Starting notification timer for', notificationData.duration, 'ms');
      timer = setTimeout(() => {
        console.log('App.jsx: Notification timer completed. Hiding toast and setting view to main.');
        setShowNotificationToast(false);
        setNotificationData(null); // Efface les données de notification
        setView('main'); // Retourne toujours à l'interface de pointage principale après la notification
      }, notificationData.duration);
    }

    return () => {
      if (timer) {
        console.log('App.jsx: Cleaning up notification timer.');
        clearTimeout(timer);
      }
    };
  }, [showNotificationToast, notificationData]); // Dépendances pour cet effet

  const handleScanSuccess = useCallback((data) => {
    console.log('App.jsx: handleScanSuccess called with data:', data);
    setNotificationData(data);
    setShowNotificationToast(true);
    // La vue sera définie sur 'main' par le useEffect du minuteur de notification
  }, []);



  const isLoading = authLoading || loadingSettings;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  // Interface principale de pointage - accessible sans authentification
  if (view === 'main' || view === 'clocking') {
    return (
      <>
        <ClockingInterface
          onAdminAccess={() => setView('admin')}
        />
        {notificationData && (
          <NotificationToast
            isVisible={showNotificationToast}
            message={notificationData.message}
            type={notificationData.type}
            duration={notificationData.duration}
          />
        )}
      </>
    );
  }

  // Vue admin - nécessite authentification
  if (view === 'admin') {
    if (!session) {
      return <LoginForm onSwitchToQR={() => setView('qr')} onBackToClocking={() => setView('main')} />;
    }

    if (userProfile && userProfile.role === 'admin') {
      return <AdminPanel onBackToClocking={() => setView('main')} />;
    }

    // Si utilisateur connecté mais pas admin, retour au dashboard
    return <Dashboard onBackToClocking={() => setView('main')} />;
  }

  // Vue QR Scanner pour login (ancienne fonctionnalité)
  if (view === 'qr') {
    return (
      <QRScannerPage 
        onBackToLogin={() => setView('admin')} 
        onBackToMain={() => setView('main')} // Ceci sera appelé immédiatement après le scan
        onScanSuccess={handleScanSuccess} // Passe le nouveau gestionnaire
      />
    );
  }

  // Vue par défaut (fallback)
  return (
    <>
      <ClockingInterface
        onAdminAccess={() => setView('admin')}
      />
      {notificationData && (
        <NotificationToast
          isVisible={showNotificationToast}
          message={notificationData.message}
          type={notificationData.type}
          duration={notificationData.duration}
        />
      )}
    </>
  );
};

const AppContent = () => {
  const { kioskPassword, loadingSettings } = useAppSettings();
  const [isKioskUnlocked, setIsKioskUnlocked] = useState(false);

  useEffect(() => {
    if (!loadingSettings) {
      if (!kioskPassword || sessionStorage.getItem('kioskUnlocked') === 'true') {
        setIsKioskUnlocked(true);
      }
    }
  }, [kioskPassword, loadingSettings]);

  const handleUnlock = () => {
    sessionStorage.setItem('kioskUnlocked', 'true');
    setIsKioskUnlocked(true);
  };

  if (loadingSettings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement des paramètres...</p>
        </div>
      </div>
    );
  }

  if (!isKioskUnlocked) {
    return <KioskLockScreen onUnlock={handleUnlock} />;
  }

  return <MainApp />;
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppSettingsProvider>
          <div className="min-h-screen bg-background text-foreground">
            <AppContent />
            <Toaster />
            <GlobalRobotAnimation />
          </div>
        </AppSettingsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
