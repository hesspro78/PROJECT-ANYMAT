import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { QrCode, Clock, Settings } from 'lucide-react';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import QRScannerPage from './QRScannerPage';

const ClockingInterface = ({ onAdminAccess }) => {
  const { appName, appLogo, clockingBackground } = useAppSettings();
  const [view, setView] = useState('main'); // 'main' or 'scanner'
  const [adminKeySequence, setAdminKeySequence] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Gestion des raccourcis clavier pour l'accès admin
  useEffect(() => {
    const handleKeyPress = (e) => {
      const newSequence = adminKeySequence + e.key.toLowerCase();
      setAdminKeySequence(newSequence);
      
      // Vérifier si la séquence "admin" a été tapée
      if (newSequence.includes('admin')) {
        onAdminAccess();
        setAdminKeySequence('');
      } else if (newSequence.length > 10) {
        // Réinitialiser si trop long
        setAdminKeySequence('');
      }
    };

    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, [adminKeySequence, onAdminAccess]);

  // Auto-reset après timeout de séquence
  useEffect(() => {
    const timer = setTimeout(() => {
      setAdminKeySequence('');
    }, 3000);
    return () => clearTimeout(timer);
  }, [adminKeySequence]);

  // Mise à jour de l'horloge en temps réel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (view === 'scanner') {
    return (
      <QRScannerPage 
        onBackToMain={() => setView('main')}
      />
    );
  }

  return (
    <>
      {/* Bouton admin discret en bas à droite de l'écran */}
      <Button
        variant="ghost"
        size="sm"
        onClick={onAdminAccess}
        className="fixed bottom-6 right-6 z-50 opacity-40 hover:opacity-100 transition-all duration-500 text-white/60 hover:text-white p-3 rounded-xl shadow-2xl backdrop-blur-xl border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10"
        title="Accès Administration (ou tapez 'admin')"
        style={{
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
        }}
      >
        <Settings className="h-5 w-5 animate-pulse" />
      </Button>



      <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden bg-cover bg-center"
           style={{ backgroundImage: `url('${clockingBackground}')` }}>
        {/* Overlay for glassmorphism effect */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
        
        {/* Background animated elements - keep them but ensure they are behind the overlay */}
        <div className="absolute inset-0 overflow-hidden z-0">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl animate-pulse" 
               style={{ filter: 'blur(60px)' }}></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse delay-1000"
               style={{ filter: 'blur(80px)' }}></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-500"
               style={{ filter: 'blur(70px)' }}></div>
          
          {/* Light trails */}
          <div className="absolute top-0 left-1/4 w-1 h-full bg-gradient-to-b from-transparent via-white/10 to-transparent animate-pulse delay-300" />
          <div className="absolute top-0 right-1/3 w-1 h-full bg-gradient-to-b from-transparent via-purple-400/20 to-transparent animate-pulse delay-700" />
        </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo et titre */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center space-x-4 mb-6 p-6 rounded-2xl backdrop-blur-xl bg-white/5 border border-white/10 shadow-2xl"
               style={{
                 boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
               }}>
            <img
              src={appLogo}
              alt={`${appName} Logo`}
              className="h-16 w-16 rounded-xl shadow-2xl bg-white/10 backdrop-blur-sm p-2 border border-white/20"
            />
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                {appName}
              </h1>
              <p className="text-white/80 text-lg drop-shadow-md">
                Système de Pointage
              </p>
            </div>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key="main"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="mb-8"
            >
              <Button
                onClick={() => {
                  console.log("🚀 Navigating to scanner...");
                  setView('scanner');
                }}
                className="relative w-full h-32 text-xl font-bold overflow-hidden border-0 shadow-2xl group backdrop-blur-xl bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/30 transition-all duration-500"
                size="lg"
                style={{
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                }}
              >
                {/* Animation de fond */}
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600/50 via-blue-600/50 to-cyan-500/50 opacity-75 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className={"absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%23ffffff\" fill-opacity=\"0.1\"%3E%3Ccircle cx=\"30\" cy=\"30\" r=\"2\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] animate-pulse"}></div>
                
                {/* Contenu du bouton */}
                <div className="relative z-10 flex flex-col items-center space-y-3">
                  <motion.div
                    animate={{ 
                      rotateY: [0, 360],
                      scale: [1, 1.1, 1]
                    }}
                    transition={{ 
                      duration: 3,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  >
                    <QrCode className="h-12 w-12 text-white drop-shadow-lg" />
                  </motion.div>
                  <span className="text-white drop-shadow-lg">
                    Pointer avec QR Code
                  </span>
                </div>

                {/* Effet de brillance */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12"
                  animate={{ x: [-100, 400] }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    repeatDelay: 3
                  }}
                />
              </Button>
            </motion.div>

            {/* Indicateur d'heure en temps réel */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-center"
            >
              <> {/* Added Fragment here */}
                <div className="backdrop-blur-xl bg-white/10 rounded-2xl p-6 border border-white/20 shadow-2xl"
                     style={{
                       boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                     }}>
                  <div className="flex items-center justify-center space-x-3 text-white">
                    <Clock className="h-6 w-6 text-cyan-400" />
                    <div>
                      <p className="text-lg font-semibold">
                        {currentTime.toLocaleTimeString('fr-FR')}
                      </p>
                      <p className="text-sm text-white/70">
                        {currentTime.toLocaleDateString('fr-FR', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </> {/* Closed Fragment here */}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer créateur avec effet néon */}
      <motion.footer
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.8 }}
        className="fixed bottom-0 left-0 right-0 z-20 pb-4 pt-6"
      >
        <div className="text-center">
          <motion.p
            animate={{
              textShadow: [
                "0 0 5px #00ffff, 0 0 10px #00ffff, 0 0 15px #00ffff",
                "0 0 10px #ff00ff, 0 0 20px #ff00ff, 0 0 30px #ff00ff",
                "0 0 5px #00ff00, 0 0 10px #00ff00, 0 0 15px #00ff00",
                "0 0 5px #00ffff, 0 0 10px #00ffff, 0 0 15px #00ffff"
              ]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="text-white text-sm font-medium tracking-wide"
            style={{
              fontSize: '13px',
              fontFamily: 'ui-sans-serif, system-ui, -apple-system, sans-serif',
              filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.8))'
            }}
          >
            Propulsé par{' '}
            <motion.span
              animate={{
                color: ['#00ffff', '#ff00ff', '#00ff00', '#ffff00', '#00ffff']
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear"
              }}
              className="font-semibold"
            >
              Taoufik Jadi
            </motion.span>
            {' '}–{' '}
            <motion.span
              animate={{
                opacity: [0.7, 1, 0.7]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              📞 +212 6 13 80 55 03
            </motion.span>
          </motion.p>
        </div>
      </motion.footer>
    </div>
    </>
  );
};

export default ClockingInterface;
