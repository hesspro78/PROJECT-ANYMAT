import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const FuturisticRobotAnimation = ({ 
  isVisible, 
  onComplete,
  duration = 5000 
}) => {
  console.log('FuturisticRobotAnimation render - isVisible:', isVisible);

  // Auto-complete après la duration
  useEffect(() => {
    let timer;
    if (isVisible) {
      console.log('FuturisticRobotAnimation: Starting timer for', duration, 'ms');
      timer = setTimeout(() => {
        console.log('FuturisticRobotAnimation: Timer completed, calling onComplete');
        if (onComplete) {
          onComplete();
        }
      }, duration);
    }

    return () => {
      if (timer) {
        console.log('FuturisticRobotAnimation: Cleaning up timer');
        clearTimeout(timer);
      }
    };
  }, [isVisible, duration, onComplete]);

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          key="futuristic-robot-animation"
          className="fixed inset-0 z-[60] pointer-events-none flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Overlay holographique */}
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/20 via-purple-900/20 to-blue-900/20 backdrop-blur-sm" />
          
          {/* Grille holographique de fond */}
          <div className="absolute inset-0 opacity-30">
            <motion.div
              className="h-full w-full"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)
                `,
                backgroundSize: '50px 50px'
              }}
              animate={{
                backgroundPosition: ['0px 0px', '50px 50px']
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          </div>

          {/* Container principal centré */}
          <motion.div
            className="relative z-10 flex items-center justify-center"
            initial={{ scale: 0, rotateY: -180 }}
            animate={{ scale: 1, rotateY: 0 }}
            exit={{ scale: 0, rotateY: 180 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 25,
              delay: 0.2
            }}
          >
            {/* Cercles d'énergie en arrière-plan */}
            <motion.div
              className="absolute w-96 h-96 rounded-full border-2 border-cyan-400/30"
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 360],
                opacity: [0.3, 0.8, 0.3]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear"
              }}
            />
            
            <motion.div
              className="absolute w-80 h-80 rounded-full border border-purple-400/20"
              animate={{
                scale: [1.1, 0.9, 1.1],
                rotate: [360, 0],
                opacity: [0.2, 0.6, 0.2]
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "linear"
              }}
            />

            {/* Robot holographique au centre */}
            <motion.div
              className="relative w-48 h-48 flex items-center justify-center"
              animate={{
                y: [-5, 5, -5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              {/* Corps du robot futuriste */}
              <motion.div
                className="relative w-32 h-40 bg-gradient-to-b from-cyan-400/80 to-blue-500/80 rounded-2xl border border-cyan-300 shadow-2xl backdrop-blur-sm"
                style={{
                  boxShadow: '0 0 30px rgba(0, 255, 255, 0.5), inset 0 0 20px rgba(255, 255, 255, 0.1)'
                }}
                animate={{
                  boxShadow: [
                    '0 0 30px rgba(0, 255, 255, 0.5), inset 0 0 20px rgba(255, 255, 255, 0.1)',
                    '0 0 50px rgba(0, 255, 255, 0.8), inset 0 0 30px rgba(255, 255, 255, 0.2)',
                    '0 0 30px rgba(0, 255, 255, 0.5), inset 0 0 20px rgba(255, 255, 255, 0.1)'
                  ]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                {/* Tête du robot */}
                <motion.div
                  className="absolute -top-6 left-1/2 transform -translate-x-1/2 w-20 h-16 bg-gradient-to-b from-cyan-300/90 to-cyan-500/90 rounded-xl border border-cyan-200"
                  style={{
                    boxShadow: '0 0 20px rgba(0, 255, 255, 0.6)'
                  }}
                >
                  {/* Yeux du robot */}
                  <motion.div
                    className="absolute top-4 left-3 w-3 h-3 bg-white rounded-full"
                    animate={{
                      boxShadow: [
                        '0 0 10px rgba(255, 255, 255, 0.8)',
                        '0 0 20px rgba(0, 255, 255, 1)',
                        '0 0 10px rgba(255, 255, 255, 0.8)'
                      ]
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                  <motion.div
                    className="absolute top-4 right-3 w-3 h-3 bg-white rounded-full"
                    animate={{
                      boxShadow: [
                        '0 0 10px rgba(255, 255, 255, 0.8)',
                        '0 0 20px rgba(0, 255, 255, 1)',
                        '0 0 10px rgba(255, 255, 255, 0.8)'
                      ]
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 0.1
                    }}
                  />
                  
                  {/* Antenne */}
                  <motion.div
                    className="absolute -top-3 left-1/2 transform -translate-x-1/2 w-1 h-4 bg-cyan-400"
                    animate={{
                      height: [16, 20, 16],
                      boxShadow: [
                        '0 0 5px rgba(0, 255, 255, 0.5)',
                        '0 0 15px rgba(0, 255, 255, 1)',
                        '0 0 5px rgba(0, 255, 255, 0.5)'
                      ]
                    }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                </motion.div>

                {/* Écran central */}
                <motion.div
                  className="absolute top-6 left-1/2 transform -translate-x-1/2 w-16 h-10 bg-black/80 rounded border border-cyan-300 flex items-center justify-center"
                  style={{
                    boxShadow: 'inset 0 0 10px rgba(0, 255, 255, 0.3)'
                  }}
                >
                  <motion.div
                    className="text-green-400 text-2xl font-bold"
                    animate={{
                      color: ['#10b981', '#06b6d4', '#8b5cf6', '#10b981'],
                      textShadow: [
                        '0 0 10px rgba(16, 185, 129, 0.8)',
                        '0 0 10px rgba(6, 182, 212, 0.8)',
                        '0 0 10px rgba(139, 92, 246, 0.8)',
                        '0 0 10px rgba(16, 185, 129, 0.8)'
                      ]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    ✓
                  </motion.div>
                </motion.div>

                {/* Bras du robot */}
                <motion.div
                  className="absolute top-8 -left-6 w-4 h-16 bg-gradient-to-b from-cyan-400/70 to-blue-500/70 rounded-full border border-cyan-300/50"
                  animate={{
                    rotate: [0, 15, -15, 0]
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
                <motion.div
                  className="absolute top-8 -right-6 w-4 h-16 bg-gradient-to-b from-cyan-400/70 to-blue-500/70 rounded-full border border-cyan-300/50"
                  animate={{
                    rotate: [0, -15, 15, 0]
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              </motion.div>
            </motion.div>

            {/* Particules d'énergie volantes */}
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={`energy-${i}`}
                className="absolute w-2 h-2 bg-cyan-400 rounded-full"
                style={{
                  boxShadow: '0 0 10px rgba(0, 255, 255, 0.8)'
                }}
                initial={{ 
                  x: 0,
                  y: 0,
                  opacity: 0,
                  scale: 0
                }}
                animate={{
                  x: [0, Math.cos(i * 30 * Math.PI / 180) * 150],
                  y: [0, Math.sin(i * 30 * Math.PI / 180) * 150],
                  opacity: [0, 1, 0],
                  scale: [0, 1.5, 0]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.1,
                  ease: "easeOut"
                }}
              />
            ))}

            {/* Lignes d'énergie qui tournent */}
            {[...Array(4)].map((_, i) => (
              <motion.div
                key={`line-${i}`}
                className="absolute w-32 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
                style={{
                  transformOrigin: 'center'
                }}
                animate={{
                  rotate: [i * 90, i * 90 + 360],
                  opacity: [0.3, 1, 0.3]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            ))}
          </motion.div>

          {/* Texte de succès holographique */}
          <motion.div
            className="absolute bottom-32 left-1/2 transform -translate-x-1/2"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            <motion.div
              className="text-center px-8 py-4 bg-black/40 backdrop-blur-lg rounded-2xl border border-cyan-400/30"
              style={{
                boxShadow: '0 0 30px rgba(0, 255, 255, 0.2)'
              }}
              animate={{
                borderColor: [
                  'rgba(6, 182, 212, 0.3)',
                  'rgba(139, 92, 246, 0.5)',
                  'rgba(16, 185, 129, 0.4)',
                  'rgba(6, 182, 212, 0.3)'
                ]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <motion.h2
                className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-green-400 bg-clip-text text-transparent"
                animate={{
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear"
                }}
                style={{
                  backgroundSize: '200% 200%'
                }}
              >
                ✅ POINTAGE RÉUSSI
              </motion.h2>
              <motion.p
                className="text-cyan-300 text-sm mt-2"
                animate={{
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                Système activé avec succès
              </motion.p>
            </motion.div>
          </motion.div>

          {/* Barre de progression futuriste */}
          <motion.div
            className="absolute bottom-16 left-1/2 transform -translate-x-1/2 w-80 h-3 bg-black/40 rounded-full border border-cyan-400/30 backdrop-blur-sm"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ delay: 1.2 }}
            style={{
              boxShadow: 'inset 0 0 10px rgba(0, 255, 255, 0.2)'
            }}
          >
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-purple-500 to-green-400 relative overflow-hidden"
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{
                duration: (duration / 1000) - 1.5,
                ease: "linear",
                delay: 1.5
              }}
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                animate={{
                  x: ['-100%', '100%']
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            </motion.div>
          </motion.div>


        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FuturisticRobotAnimation;
