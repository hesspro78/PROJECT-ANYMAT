import React from 'react';
import { useRobotAnimation } from '@/hooks/useRobotAnimation';
import FuturisticRobotAnimation from './FuturisticRobotAnimation';

const GlobalRobotAnimation = () => {
  const { isVisible, hideAnimation, duration } = useRobotAnimation();

  console.log('🤖 GlobalRobotAnimation render - isVisible:', isVisible, 'duration:', duration);

  return (
    <FuturisticRobotAnimation
      isVisible={isVisible}
      onComplete={hideAnimation}
      duration={duration}
    />
  );
};

export default GlobalRobotAnimation;
