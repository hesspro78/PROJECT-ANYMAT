import React from 'react';
import { Button } from '@/components/ui/button';
import { triggerRobotAnimation } from '@/hooks/useRobotAnimation';

const TestRobotButton = () => {
  const handleTestAnimation = () => {
    console.log('🧪 Test animation robot déclenché');
    triggerRobotAnimation({
      userName: 'Test User',
      action: 'in',
      timestamp: new Date().toLocaleString('fr-FR'),
      message: '🧪 Test de l\'animation robot'
    });
  };

  return (
    <Button
      onClick={handleTestAnimation}
      variant="outline"
      size="sm"
      className="fixed bottom-4 left-4 z-50 bg-purple-600 text-white hover:bg-purple-700 border-purple-500"
    >
      🤖 Test Animation
    </Button>
  );
};

export default TestRobotButton;
