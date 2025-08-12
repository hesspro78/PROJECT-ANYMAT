import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppSettingsContext = createContext();

export const useAppSettings = () => {
  const context = useContext(AppSettingsContext);
  if (!context) {
    throw new Error('useAppSettings must be used within an AppSettingsProvider');
  }
  return context;
};

export const AppSettingsProvider = ({ children }) => {
  const [appName, setAppName] = useState('TimeTracker Pro');
  const [appLogo, setAppLogo] = useState('/logo.svg');
  const [kioskPassword] = useState('1234567800');
  const [kioskPasswordFailMessage] = useState('Mot de passe incorrect. Veuillez réessayer.');
  const [clockingBackground, setClockingBackground] = useState('/ocean-beach-aerial-view-scenery-hd-wallpaper-uhdpaper.com-20@0@f.jpg');
  const [clockInMessage, setClockInMessage] = useState('👋 Bienvenue {employee_name} ! ✅ Pointage d\'entrée à {timestamp}. Bonne journée !');
  const [clockOutMessage, setClockOutMessage] = useState('👋 Au revoir {employee_name} ! ✅ Sortie enregistrée à {timestamp}. Merci pour aujourd\'hui !');
  const [notificationDuration, setNotificationDuration] = useState(3000); // New state for notification duration
  const [robotAnimationEnabled, setRobotAnimationEnabled] = useState(true); // Activer/désactiver l'animation robot
  const [robotAnimationDuration, setRobotAnimationDuration] = useState(5000); // Durée de l'animation robot
  const [loadingSettings, setLoadingSettings] = useState(true);

  const loadInitialSettings = useCallback(async () => {
    setLoadingSettings(true);
    try {
      const localAppName = localStorage.getItem('appName');
      const localAppLogo = localStorage.getItem('appLogo');
      const localClockingBackground = localStorage.getItem('clockingBackground');
      const localClockInMessage = localStorage.getItem('clockInMessage');
      const localClockOutMessage = localStorage.getItem('clockOutMessage');
      const localNotificationDuration = localStorage.getItem('notificationDuration');
      const localRobotAnimationEnabled = localStorage.getItem('robotAnimationEnabled');
      const localRobotAnimationDuration = localStorage.getItem('robotAnimationDuration');

      if (localAppName) setAppName(localAppName);
      if (localAppLogo) setAppLogo(localAppLogo);
      if (localClockingBackground) setClockingBackground(localClockingBackground);
      if (localClockInMessage) setClockInMessage(localClockInMessage);
      if (localClockOutMessage) setClockOutMessage(localClockOutMessage);
      if (localNotificationDuration) setNotificationDuration(Number(localNotificationDuration));
      if (localRobotAnimationEnabled !== null) setRobotAnimationEnabled(localRobotAnimationEnabled === 'true');
      if (localRobotAnimationDuration) setRobotAnimationDuration(Number(localRobotAnimationDuration));
      
    } catch (e) {
      console.error("Error in loadInitialSettings:", e);
      // Fallback to local storage if there's an issue
      const localAppName = localStorage.getItem('appName');
      const localAppLogo = localStorage.getItem('appLogo');
      const localClockingBackground = localStorage.getItem('clockingBackground');
      const localClockInMessage = localStorage.getItem('clockInMessage');
      const localClockOutMessage = localStorage.getItem('clockOutMessage');
      const localNotificationDuration = localStorage.getItem('notificationDuration');
      const localRobotAnimationEnabled = localStorage.getItem('robotAnimationEnabled');
      const localRobotAnimationDuration = localStorage.getItem('robotAnimationDuration');

      if (localAppName) setAppName(localAppName);
      if (localAppLogo) setAppLogo(localAppLogo);
      if (localClockingBackground) setClockingBackground(localClockingBackground);
      if (localClockInMessage) setClockInMessage(localClockInMessage);
      if (localClockOutMessage) setClockOutMessage(localClockOutMessage);
      if (localNotificationDuration) setNotificationDuration(Number(localNotificationDuration));
      if (localRobotAnimationEnabled !== null) setRobotAnimationEnabled(localRobotAnimationEnabled === 'true');
      if (localRobotAnimationDuration) setRobotAnimationDuration(Number(localRobotAnimationDuration));
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  useEffect(() => {
    loadInitialSettings();
  }, [loadInitialSettings]);

  useEffect(() => {
    localStorage.setItem('appName', appName);
    document.title = appName;
  }, [appName]);

  useEffect(() => {
    localStorage.setItem('appLogo', appLogo);
    const favicon = document.querySelector("link[rel~='icon']");
    if (favicon) {
      favicon.href = appLogo;
    }
  }, [appLogo]);

  useEffect(() => {
    localStorage.setItem('clockingBackground', clockingBackground);
  }, [clockingBackground]);

  useEffect(() => {
    localStorage.setItem('clockInMessage', clockInMessage);
  }, [clockInMessage]);

  useEffect(() => {
    localStorage.setItem('clockOutMessage', clockOutMessage);
  }, [clockOutMessage]);

  useEffect(() => {
    localStorage.setItem('notificationDuration', notificationDuration.toString());
  }, [notificationDuration]);

  useEffect(() => {
    localStorage.setItem('robotAnimationEnabled', robotAnimationEnabled.toString());
  }, [robotAnimationEnabled]);

  useEffect(() => {
    localStorage.setItem('robotAnimationDuration', robotAnimationDuration.toString());
  }, [robotAnimationDuration]);

  const updateAppSetting = (key, newValue) => {
    try {
      if (key === 'appName') setAppName(newValue);
      else if (key === 'appLogo') setAppLogo(newValue);
      else if (key === 'clockingBackground') setClockingBackground(newValue);
      else if (key === 'clockInMessage') setClockInMessage(newValue);
      else if (key === 'clockOutMessage') setClockOutMessage(newValue);
      else if (key === 'notificationDuration') setNotificationDuration(Number(newValue));
      else if (key === 'robotAnimationEnabled') setRobotAnimationEnabled(newValue === 'true');
      else if (key === 'robotAnimationDuration') setRobotAnimationDuration(Number(newValue));
      
      localStorage.setItem(key, newValue);
    } catch (error) {
      console.error(`Failed to update setting ${key}:`, error);
    }
  };

  const value = {
    appName,
    setAppName: (name) => updateAppSetting('appName', name),
    appLogo,
    setAppLogo: (logo) => updateAppSetting('appLogo', logo),
    kioskPassword,
    kioskPasswordFailMessage,
    clockingBackground,
    setClockingBackground: (bg) => updateAppSetting('clockingBackground', bg),
    clockInMessage,
    setClockInMessage: (msg) => updateAppSetting('clockInMessage', msg),
    clockOutMessage,
    setClockOutMessage: (msg) => updateAppSetting('clockOutMessage', msg),
    notificationDuration,
    setNotificationDuration: (duration) => updateAppSetting('notificationDuration', duration),
    robotAnimationEnabled,
    setRobotAnimationEnabled: (enabled) => updateAppSetting('robotAnimationEnabled', enabled),
    robotAnimationDuration,
    setRobotAnimationDuration: (duration) => updateAppSetting('robotAnimationDuration', duration),
    loadInitialSettings,
    loadingSettings
  };

  return (
    <AppSettingsContext.Provider value={value}>
      {children}
    </AppSettingsContext.Provider>
  );
};
