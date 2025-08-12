import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Html5Qrcode } from 'html5-qrcode';
import { supabase } from '@/lib/supabaseClient';
import { Button } from '@/components/ui/button';
import { QrCode, X, CheckCircle, LogIn, LogOut, ArrowLeft, Loader2, RefreshCw } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { playClockInSound, playClockOutSound } from '@/lib/audioUtils';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { triggerRobotAnimation } from '@/hooks/useRobotAnimation';
// NotificationToast n'est plus importé ici, il sera géré par App.jsx

const QRScannerPage = ({ onBackToLogin, onBackToMain, onScanSuccess }) => { // Ajout de onScanSuccess
  const { clockingBackground, clockInMessage, clockOutMessage, notificationDuration } = useAppSettings();
  const [status, setStatus] = useState('scanning'); // scanning, verifying, success, error
  const [message, setMessage] = useState('Veuillez scanner votre QR Code');
  const [messageStyle, setMessageStyle] = useState('text-muted-foreground');
  const [actionType, setActionType] = useState(''); // 'in' or 'out'
  const [userInfo, setUserInfo] = useState(null); 
  const scannerRef = useRef(null);

  // Les états et useEffect liés à NotificationToast sont supprimés d'ici

  const resetScanner = useCallback(() => {
    console.log('QRScannerPage: resetScanner called');
    setActionType('');
    setUserInfo(null);
    setStatus('scanning');
    setMessage('Veuillez scanner votre QR Code');
    setMessageStyle('text-muted-foreground');
  }, []);

  const handleScanVerification = useCallback(async (userId) => {
    setStatus('verifying');
    setMessage('Vérification en cours...');
    setMessageStyle('text-muted-foreground');

    try {
      const { data, error } = await supabase.functions.invoke('record-time-entry', {
        body: { userId },
      });

      if (error) {
        throw new Error(`Erreur de fonction Edge : ${error.message}`);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      setActionType(data.action);
      setUserInfo(data.user || { userName: 'Utilisateur' });

      const employeeName = data.user?.full_name || data.user?.username || 'Employé';
      const timestamp = format(new Date(), 'HH:mm:ss dd/MM/yyyy', { locale: fr });

      let finalMessage = '';
      if (data.action === 'in') {
        finalMessage = clockInMessage
          .replace('{employee_name}', employeeName)
          .replace('{timestamp}', timestamp);
        playClockInSound();
      } else {
        finalMessage = clockOutMessage
          .replace('{employee_name}', employeeName)
          .replace('{timestamp}', timestamp);
        playClockOutSound();
      }
      
      // Déclenche l'animation robot
      triggerRobotAnimation({
        userName: employeeName,
        action: data.action,
        timestamp: timestamp,
        message: finalMessage
      });

      // Appelle la fonction onScanSuccess du parent avec les données de la notification
      if (onScanSuccess) {
        onScanSuccess({
          message: finalMessage,
          type: data.action === 'in' ? 'clock-in' : 'clock-out',
          duration: notificationDuration,
          userName: employeeName
        });
      }

      // Retourne immédiatement à la vue principale - l'animation sera gérée globalement
      if (onBackToMain) {
        onBackToMain();
      }

    } catch (error) {
      console.error("Verification failed:", error);
      setStatus('error');
      setMessage(error.message || "Une erreur est survenue.");
      setMessageStyle('text-red-500 font-semibold');
      setTimeout(() => {
        resetScanner(); // Réinitialise le scanner si l'on reste sur cette page suite à une erreur
      }, 2000);
    }
  }, [resetScanner, clockInMessage, clockOutMessage, notificationDuration, onScanSuccess, onBackToMain]);

  useEffect(() => {
    let html5Qrcode;
    let mounted = true;

    const checkBrowserSupport = () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        return { supported: false, error: "Ce navigateur ne supporte pas l'accès à la caméra." };
      }

      if (!window.location.protocol.includes('https') && window.location.hostname !== 'localhost') {
        return { supported: false, error: "L'accès à la caméra nécessite une connexion HTTPS." };
      }

      return { supported: true };
    };

    const startScanner = async () => {
      console.log("startScanner called", { status, scannerRef: !!scannerRef.current, mounted });

      // Ne démarre le scanner que si le statut est 'scanning' et qu'il n'est pas déjà en cours d'exécution
      // Et seulement si le composant est toujours monté
      if (status === 'scanning' && !scannerRef.current && mounted) {
        console.log("Waiting for DOM element...");

        let readerElement = null;
        let attempts = 0;
        const maxAttempts = 10;

        while (!readerElement && attempts < maxAttempts && mounted) {
          await new Promise(resolve => setTimeout(resolve, 100));
          readerElement = document.getElementById('qr-reader');
          attempts++;
          console.log(`Attempt ${attempts}: Element found:`, !!readerElement);
        }

        if (!readerElement || !mounted) {
          console.error("QR reader element not found after retries", {
            element: !!readerElement,
            mounted,
            attempts,
            allElements: document.querySelectorAll('[id*="qr"]').length
          });
          setStatus('error');
          setMessage("Erreur d'initialisation du scanner.");
          setMessageStyle('text-red-500 font-semibold');
          return;
        }

        console.log("✅ QR reader element found:", readerElement);

        const browserCheck = checkBrowserSupport();
        console.log("Browser check:", browserCheck);

        if (!browserCheck.supported && mounted) {
          setStatus('error');
          setMessage(browserCheck.error);
          setMessageStyle('text-red-500 font-semibold');
          return;
        }

        console.log("Skipping permission check, trying direct scanner init...");

        if (!mounted) return;

        try {
          console.log("Creating Html5Qrcode instance...");
          html5Qrcode = new Html5Qrcode('qr-reader');
          scannerRef.current = html5Qrcode;

          console.log("Html5Qrcode instance created, starting camera...");

          const onScanSuccessCallback = (decodedText) => {
            console.log("QR scanned:", decodedText);
            if (mounted && status === 'scanning' && scannerRef.current) { // S'assurer que le statut est toujours 'scanning'
              handleScanVerification(decodedText);
            }
          };

          const cameraConfig = { facingMode: "environment" };
          const scannerConfig = {
            fps: 10,
            qrbox: 250
          };

          console.log("Starting scanner with config:", { cameraConfig, scannerConfig });

          await html5Qrcode.start(
            cameraConfig,
            scannerConfig,
            onScanSuccessCallback, // Utilise le nouveau nom de fonction
            (errorMessage) => {
              // Ignorer les erreurs de scan mineures
            }
          );

          console.log("✅ Scanner started successfully!");

        } catch (err) {
          console.error("Scanner initialization failed:", err);
          if (mounted) {
            setStatus('error');
            let errorMsg = "Impossible d'activer la caméra.";

            if (err.name === 'NotAllowedError') {
              errorMsg = "Accès à la caméra refusé. Autorisez l'accès et rechargez.";
            } else if (err.name === 'NotFoundError') {
              errorMsg = "Aucune caméra détectée sur cet appareil.";
            } else if (err.name === 'NotSupportedError') {
              errorMsg = "Caméra non supportée par ce navigateur.";
            }

            setMessage(errorMsg);
            setMessageStyle('text-red-500 font-semibold');
          }

          if (scannerRef.current) {
            try {
              if (scannerRef.current.getState && scannerRef.current.getState() === 2) {
                await scannerRef.current.stop();
              }
            } catch (clearErr) {
              // Ignorer
            }
            scannerRef.current = null;
          }
        }
      }
    };

    // Ne planifie startScanner que si le statut est 'scanning'
    let timeoutId;
    if (status === 'scanning') {
      timeoutId = setTimeout(startScanner, 100);
    }

    return () => {
      mounted = false;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      const cleanup = async () => {
        if (scannerRef.current) {
          try {
            if (scannerRef.current.getState && scannerRef.current.getState() === 2) {
              await scannerRef.current.stop();
            }
          } catch (err) {
            // Ignorer les erreurs d'arrêt
          }

          try {
            await scannerRef.current.clear();
          } catch (err) {
            // Ignorer les erreurs de nettoyage
          }

          scannerRef.current = null;
        }
      };

      cleanup();
    };
  }, [status]); // Garde status comme dépendance pour redéclencher si le statut passe à scanning

  const handleBack = () => {
    if (onBackToMain) {
      onBackToMain();
    } else if (onBackToLogin) {
      onBackToLogin();
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden bg-cover bg-center"
         style={{ backgroundImage: `url('${clockingBackground}')` }}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
      <Button onClick={handleBack} variant="ghost" className="absolute top-4 left-4 text-white hover:bg-white/10">
        <ArrowLeft className="mr-2" /> Retour
      </Button>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-black/30 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-white/20 relative z-10"
      >
        <div className="text-center mb-6">
          <QrCode className="mx-auto h-12 w-12 text-primary mb-2" />
          <h1 className="text-3xl font-bold text-white">Pointage Automatique</h1>
          <p className={`h-6 transition-colors duration-300 ${messageStyle}`}>{message}</p>
        </div>

        <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-black flex items-center justify-center mb-6">
          <AnimatePresence mode="wait">
            {status === 'scanning' && (
              <motion.div
                key="scanner"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full h-full"
              >
                <div id="qr-reader" className="w-full h-full"></div>
                <div className="absolute inset-0 border-4 border-dashed border-primary/50 rounded-lg animate-pulse"></div>
              </motion.div>
            )}
            {status === 'verifying' && (
              <motion.div key="verifying" className="text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Loader2 className="h-16 w-16 animate-spin text-primary" />
              </motion.div>
            )}
            {status === 'success' && ( 
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="text-center"
              >
                <CheckCircle className="h-24 w-24 text-green-500 mx-auto mb-4" />
                {actionType === 'in' ? <LogIn className="h-12 w-12 mx-auto text-green-400" /> : <LogOut className="h-12 w-12 mx-auto text-red-400" />}
              </motion.div>
            )}
            {status === 'error' && (
              <motion.div
                key="error"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="text-center"
              >
                <X className="h-24 w-24 text-red-500 mx-auto mb-4" />
                <Button
                  onClick={() => {
                    setStatus('scanning');
                    setMessage('Veuillez scanner votre QR Code');
                    setMessageStyle('text-muted-foreground');
                  }}
                  variant="outline"
                  className="mt-4 bg-white/10 border-white/30 text-white hover:bg-white/20"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Réessayer
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* NotificationToast est maintenant rendu par App.jsx */}
    </div>
  );
};

export default QRScannerPage;
