import { useState, useEffect, useCallback } from 'react';
import { useAppSettings } from '@/contexts/AppSettingsContext';

// Événements globaux pour l'animation robot
const ROBOT_ANIMATION_EVENT = 'robot-animation-trigger';

// Fonction pour déclencher l'animation depuis n'importe où
export const triggerRobotAnimation = (data = {}) => {
  console.log('🤖 Déclenchement animation robot:', data);
  window.dispatchEvent(new CustomEvent(ROBOT_ANIMATION_EVENT, { detail: data }));
};

// Hook pour gérer l'animation robot
export const useRobotAnimation = () => {
  const { robotAnimationEnabled, robotAnimationDuration } = useAppSettings();
  const [isVisible, setIsVisible] = useState(false);
  const [animationData, setAnimationData] = useState(null);

  // Écouter l'événement global d'animation
  useEffect(() => {
    const handleRobotAnimation = (event) => {
      console.log('🤖 Événement reçu:', event.detail);
      console.log('🤖 Animation activée:', robotAnimationEnabled);
      
      if (robotAnimationEnabled) {
        setAnimationData(event.detail);
        setIsVisible(true);
        console.log('🤖 Animation déclenchée!');
      } else {
        console.log('🤖 Animation désactivée dans les paramètres');
      }
    };

    window.addEventListener(ROBOT_ANIMATION_EVENT, handleRobotAnimation);
    
    return () => {
      window.removeEventListener(ROBOT_ANIMATION_EVENT, handleRobotAnimation);
    };
  }, [robotAnimationEnabled]);

  // Fonction pour masquer l'animation
  const hideAnimation = useCallback(() => {
    console.log('🤖 Animation terminée');
    setIsVisible(false);
    setAnimationData(null);
  }, []);

  return {
    isVisible,
    animationData,
    hideAnimation,
    duration: robotAnimationDuration,
    enabled: robotAnimationEnabled
  };
};
