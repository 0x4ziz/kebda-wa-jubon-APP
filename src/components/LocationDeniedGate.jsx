import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Settings, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { checkLocationPermission, requestLocation } from '@/components/locationUtils';

/**
 * Shown when user previously denied location permission
 * Offers retry or manual branch selection
 */
export default function LocationDeniedGate({ onLocationGranted, onSkip }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleRetry = async () => {
    setLoading(true);
    setError(null);
    try {
      const coords = await requestLocation();
      onLocationGranted(coords);
    } catch (err) {
      if (err.code === 1) {
        setError('الإذن لا يزال مرفوضاً. يرجى تفعيل الموقع من إعدادات المتصفح.');
      } else {
        setError('تعذّر تحديد موقعك. تأكد من تفعيل الموقع وأعد المحاولة.');
      }
      setLoading(false);
    }
  };

  const handleOpenSettings = () => {
    const message = 'يرجى الذهاب إلى إعدادات المتصفح وتفعيل إذن الموقع للموقع الحالي.';
    alert(message);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #3a2000 100%)' }}>

      <motion.div
        className="absolute w-72 h-72 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(244,123,32,0.2) 0%, transparent 70%)' }}
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 4, repeat: Infinity }}
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative text-center max-w-sm w-full"
      >
        <div className="w-20 h-20 bg-orange-500/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-6 border border-orange-400/30">
          <AlertCircle className="w-9 h-9 text-orange-400" />
        </div>

        <h2 className="text-white text-2xl font-extrabold mb-2">الموقع معطّل</h2>
        <p className="text-white/60 text-sm leading-relaxed mb-1">
          نحتاج إلى موقعك فقط لتحديد أقرب فرع إليك.
        </p>
        <p className="text-orange-300/60 text-xs mb-8">
          لن نتذكره سوى مرة واحدة
        </p>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-2 bg-red-500/10 border border-red-400/30 rounded-xl p-3 mb-4 text-right"
          >
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <span className="text-red-300 text-xs leading-relaxed">{error}</span>
          </motion.div>
        )}

        <div className="space-y-3">
          <Button
            onClick={handleRetry}
            disabled={loading}
            className="w-full h-11 bg-orange-500 hover:bg-orange-600 rounded-xl text-sm font-bold"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                جاري التفعيل...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                تفعيل الموقع
              </span>
            )}
          </Button>

          <Button
            onClick={handleOpenSettings}
            variant="outline"
            className="w-full h-11 border-white/20 text-white hover:bg-white/10 rounded-xl text-sm font-bold"
          >
            <Settings className="w-4 h-4 ml-2" />
            فتح الإعدادات
          </Button>

          <button
            onClick={onSkip}
            className="w-full text-white/40 text-xs hover:text-white/60 transition py-2"
          >
            متابعة بدون موقع
          </button>
        </div>
      </motion.div>
    </div>
  );
}