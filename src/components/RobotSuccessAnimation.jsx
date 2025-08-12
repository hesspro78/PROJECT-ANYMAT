import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const RobotSuccessAnimation = ({
  isVisible,
  onComplete,
  duration = 5000
}) => {
  console.log('RobotSuccessAnimation render - isVisible:', isVisible);

  // Auto-complete après la duration
  useEffect(() => {
    let timer;
    if (isVisible) {
      console.log('RobotSuccessAnimation: Starting timer for', duration, 'ms');
      timer = setTimeout(() => {
        console.log('RobotSuccessAnimation: Timer completed, calling onComplete');
        if (onComplete) {
          onComplete();
        }
      }, duration);
    }

    return () => {
      if (timer) {
        console.log('RobotSuccessAnimation: Cleaning up timer');
        clearTimeout(timer);
      }
    };
  }, [isVisible, duration, onComplete]);

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          key="robot-success-animation"
          className="fixed inset-0 z-[60] pointer-events-none flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Overlay léger pour mettre en valeur l'animation */}
          <div className="absolute inset-0 bg-black/20" />
          
          {/* Animation du robot centrée */}
          <motion.div
            className="relative z-10 flex items-center justify-center"
            initial={{ scale: 0, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0, y: -50 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 20,
              delay: 0.1
            }}
          >
            <motion.img
              src="https://cdn.builder.io/o/assets%2F045c234f08df4d62be0163216fed7f07%2F0208ac38aea240f9b549c0e8e337782f?alt=media&token=754d7a0d-7338-4dcc-9528-4ebc5030f91b&apiKey=045c234f08df4d62be0163216fed7f07"
              alt="Robot de succès"
              className="w-64 h-64 object-contain drop-shadow-2xl"
              initial={{ rotate: -10 }}
              animate={{ 
                rotate: [0, 5, -5, 0],
                scale: [1, 1.05, 1]
              }}
              transition={{
                duration: 2,
                repeat: 2,
                ease: "easeInOut"
              }}
            />
            
            {/* Cercles lumineux autour du robot */}
            <motion.div
              className="absolute inset-0 rounded-full border-4 border-green-400/50"
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.8, 0.3]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-blue-400/30"
              animate={{
                scale: [1.1, 1.4, 1.1],
                opacity: [0.2, 0.6, 0.2]
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5
              }}
            />

            {/* Particules d'étoiles autour du robot */}
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={`star-${i}`}
                className="absolute text-yellow-400 text-3xl pointer-events-none"
                style={{
                  left: '50%',
                  top: '50%',
                  transformOrigin: 'center'
                }}
                initial={{ 
                  rotate: i * 45,
                  x: 80,
                  y: -10,
                  opacity: 0,
                  scale: 0
                }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1.2, 0],
                  rotate: i * 45 + 360,
                  x: [80, 120, 80],
                  y: [-10, -20, -10]
                }}
                transition={{
                  duration: 3,
                  repeat: 1,
                  delay: i * 0.2,
                  ease: "easeOut"
                }}
              >
                ⭐
              </motion.div>
            ))}

            {/* Effet de paillettes supplémentaires */}
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={`sparkle-${i}`}
                className="absolute text-cyan-400 text-xl pointer-events-none"
                style={{
                  left: `${30 + Math.random() * 40}%`,
                  top: `${30 + Math.random() * 40}%`,
                }}
                initial={{ opacity: 0, scale: 0, rotate: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1.5, 0],
                  rotate: 360
                }}
                transition={{
                  duration: 1.5,
                  delay: Math.random() * 2,
                  ease: "easeOut"
                }}
              >
                ✨
              </motion.div>
            ))}
          </motion.div>

          {/* Barre de progression en bas */}
          <motion.div
            className="absolute bottom-20 left-1/2 transform -translate-x-1/2 w-64 bg-white/20 rounded-full h-2 backdrop-blur-sm border border-white/30"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ delay: 1 }}
          >
            <motion.div
              className="bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 h-2 rounded-full"
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{
                duration: (duration / 1000) - 1,
                ease: "linear",
                delay: 1
              }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default RobotSuccessAnimation;
